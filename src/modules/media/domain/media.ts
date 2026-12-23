import { err, ok, type Result } from '@shared/domain'

import type { MediaError } from './mediaErrors'

export const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const

export type AcceptedImageType = (typeof ACCEPTED_IMAGE_TYPES)[number]

/** 8 MB, agreed with the content team for photos straight from the camera. */
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024

export const ALT_TEXT_MAX_LENGTH = 160

/** Included storage of the Vercel Blob Hobby plan. */
export const STORAGE_QUOTA_BYTES = 1024 * 1024 * 1024

type Uploader = {
  readonly id: string
  readonly name: string
}

export type MediaAsset = {
  readonly id: string
  readonly url: string
  readonly pathname: string
  readonly filename: string
  readonly contentType: AcceptedImageType
  readonly sizeBytes: number
  readonly width: number
  readonly height: number
  readonly altText: string
  readonly uploadedBy: Uploader | null
  readonly createdAt: Date
  readonly updatedAt: Date
}

/** What a picker needs to show and choose an image. */
export type MediaChoice = Pick<
  MediaAsset,
  'id' | 'url' | 'filename' | 'altText' | 'width' | 'height'
>

export const toMediaChoice = (asset: MediaAsset): MediaChoice => ({
  id: asset.id,
  url: asset.url,
  filename: asset.filename,
  altText: asset.altText,
  width: asset.width,
  height: asset.height,
})

export const MEDIA_OWNER_TYPES = [
  'project',
  'service',
  'client',
  'site',
] as const

export type MediaOwnerType = (typeof MEDIA_OWNER_TYPES)[number]

/** Where an image is shown, kept so it cannot be deleted while in use. */
export type MediaReference = {
  readonly mediaId: string
  readonly ownerType: MediaOwnerType
  readonly ownerId: string
  readonly label: string
  readonly href: string
}

export const MEDIA_SORTS = ['recent', 'oldest', 'name', 'size'] as const
export type MediaSort = (typeof MEDIA_SORTS)[number]

export const MEDIA_USAGE_FILTERS = [
  'all',
  'used',
  'unused',
  'missing_alt',
] as const
export type MediaUsageFilter = (typeof MEDIA_USAGE_FILTERS)[number]

export const isMediaSort = (value: string): value is MediaSort =>
  (MEDIA_SORTS as readonly string[]).includes(value)

export const isMediaUsageFilter = (value: string): value is MediaUsageFilter =>
  (MEDIA_USAGE_FILTERS as readonly string[]).includes(value)

export type MediaQuery = {
  readonly search: string
  readonly usage: MediaUsageFilter
  readonly sort: MediaSort
}

export const DEFAULT_MEDIA_QUERY: MediaQuery = {
  search: '',
  usage: 'all',
  sort: 'recent',
}

const isAcceptedImageType = (value: string): value is AcceptedImageType =>
  (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(value)

export const checkImageFile = (file: {
  readonly contentType: string
  readonly sizeBytes: number
}): Result<AcceptedImageType, MediaError> => {
  if (!isAcceptedImageType(file.contentType)) {
    return err({ code: 'UNSUPPORTED_TYPE' })
  }
  if (file.sizeBytes > MAX_IMAGE_BYTES) return err({ code: 'TOO_LARGE' })
  return ok(file.contentType)
}

export const normalizeAltText = (value: string): string =>
  value.trim().replaceAll(/\s+/g, ' ').slice(0, ALT_TEXT_MAX_LENGTH)
