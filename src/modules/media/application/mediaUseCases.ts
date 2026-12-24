import { err, ok, type Result } from '@shared/domain'

import {
  checkImageFile,
  isSafeSvg,
  isSvgType,
  normalizeAltText,
  type AcceptedImageType,
  type MediaAsset,
  type MediaQuery,
  type MediaReference,
} from '../domain/media'
import type { MediaError } from '../domain/mediaErrors'
import type {
  BlobStorage,
  MediaOwner,
  MediaRepository,
  OwnedReference,
} from '../domain/mediaPorts'

export type MediaDeps = {
  readonly media: MediaRepository
  readonly storage: BlobStorage
  /** Only blobs from our own store can be registered. */
  readonly isOwnBlobUrl: (url: string) => boolean
}

const MAX_DIMENSION = 20_000
const MAX_FILENAME_LENGTH = 120

export type UploadedFile = {
  readonly url: string
  readonly filename: string
  readonly width: number
  readonly height: number
}

type CheckedFile = {
  readonly url: string
  readonly pathname: string
  readonly filename: string
  readonly contentType: AcceptedImageType
  readonly sizeBytes: number
  readonly width: number
  readonly height: number
}

const isValidDimension = (value: number): boolean =>
  Number.isInteger(value) && value > 0 && value <= MAX_DIMENSION

export const cleanFilename = (value: string): string => {
  const lastSegment = value.split(/[\\/]/).at(-1) ?? ''
  const cleaned = lastSegment.trim().slice(0, MAX_FILENAME_LENGTH)
  return cleaned === '' ? 'imagen' : cleaned
}

/** Trusts the store, not the browser: size and type come from the blob itself. */
const checkUploadedFile = async (
  deps: MediaDeps,
  file: UploadedFile,
): Promise<Result<CheckedFile, MediaError>> => {
  if (!deps.isOwnBlobUrl(file.url)) return err({ code: 'UPLOAD_NOT_FOUND' })
  const blob = await deps.storage.find(file.url)
  if (!blob) return err({ code: 'UPLOAD_NOT_FOUND' })

  const type = checkImageFile(blob)
  if (
    !type.ok ||
    !isValidDimension(file.width) ||
    !isValidDimension(file.height)
  ) {
    await deps.storage.remove(blob.url)
    return type.ok ? err({ code: 'UNSUPPORTED_TYPE' }) : type
  }

  if (isSvgType(type.value)) {
    const text = await deps.storage.readText(blob.url)
    if (text === null || !isSafeSvg(text)) {
      await deps.storage.remove(blob.url)
      return err({ code: 'UNSAFE_SVG' })
    }
  }

  return ok({
    url: blob.url,
    pathname: blob.pathname,
    filename: cleanFilename(file.filename),
    contentType: type.value,
    sizeBytes: blob.sizeBytes,
    width: file.width,
    height: file.height,
  })
}

export type MediaLibrary = {
  readonly assets: readonly MediaAsset[]
  readonly totalBytes: number
}

export const listMedia = async (
  deps: MediaDeps,
  query: MediaQuery,
): Promise<MediaLibrary> => {
  const [assets, totalBytes] = await Promise.all([
    deps.media.list(query),
    deps.media.totalBytes(),
  ])
  return { assets, totalBytes }
}

export type MediaDetail = {
  readonly asset: MediaAsset
  readonly references: readonly MediaReference[]
}

export const getMediaDetail = async (
  deps: MediaDeps,
  id: string,
): Promise<MediaDetail | null> => {
  const asset = await deps.media.findById(id)
  if (!asset) return null
  return { asset, references: await deps.media.referencesTo(id) }
}

export const registerUpload = async (
  deps: MediaDeps,
  input: UploadedFile & { readonly uploadedById: string },
): Promise<Result<MediaAsset, MediaError>> => {
  const checked = await checkUploadedFile(deps, input)
  if (!checked.ok) return checked
  return ok(
    await deps.media.insert({
      ...checked.value,
      altText: '',
      uploadedById: input.uploadedById,
    }),
  )
}

export const updateAltText = async (
  deps: MediaDeps,
  input: { readonly id: string; readonly altText: string },
): Promise<Result<string, MediaError>> => {
  const asset = await deps.media.findById(input.id)
  if (!asset) return err({ code: 'MEDIA_NOT_FOUND' })
  const altText = normalizeAltText(input.altText)
  await deps.media.updateAltText(asset.id, altText)
  return ok(altText)
}

/** Keeps the same id, so every page that shows the image gets the new file. */
export const replaceMediaFile = async (
  deps: MediaDeps,
  input: UploadedFile & { readonly id: string },
): Promise<Result<void, MediaError>> => {
  const asset = await deps.media.findById(input.id)
  if (!asset) return err({ code: 'MEDIA_NOT_FOUND' })
  const checked = await checkUploadedFile(deps, input)
  if (!checked.ok) return checked
  await deps.media.updateFile(asset.id, checked.value)
  await deps.storage.remove(asset.url)
  return ok(undefined)
}

export const deleteMedia = async (
  deps: MediaDeps,
  id: string,
): Promise<Result<void, MediaError>> => {
  const asset = await deps.media.findById(id)
  if (!asset) return err({ code: 'MEDIA_NOT_FOUND' })
  const references = await deps.media.referencesTo(id)
  if (references.length > 0) {
    return err({ code: 'IN_USE', references: references.length })
  }
  await deps.media.delete(asset.id)
  await deps.storage.remove(asset.url)
  return ok(undefined)
}

/** Called by the modules that show images every time they save. */
export const syncMediaReferences = async (
  deps: Pick<MediaDeps, 'media'>,
  owner: MediaOwner,
  references: readonly OwnedReference[],
): Promise<void> => {
  const unique = new Map(
    references.map((reference) => [
      `${reference.mediaId}:${reference.label}`,
      reference,
    ]),
  )
  await deps.media.replaceReferences(owner, [...unique.values()])
}
