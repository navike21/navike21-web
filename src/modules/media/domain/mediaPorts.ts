import type {
  AcceptedImageType,
  MediaAsset,
  MediaOwnerType,
  MediaQuery,
  MediaReference,
} from './media'

type NewMediaAsset = {
  readonly url: string
  readonly pathname: string
  readonly filename: string
  readonly contentType: AcceptedImageType
  readonly sizeBytes: number
  readonly width: number
  readonly height: number
  readonly altText: string
  readonly uploadedById: string
}

type MediaFileChange = Pick<
  NewMediaAsset,
  | 'url'
  | 'pathname'
  | 'filename'
  | 'contentType'
  | 'sizeBytes'
  | 'width'
  | 'height'
>

export type MediaOwner = {
  readonly ownerType: MediaOwnerType
  readonly ownerId: string
}

export type OwnedReference = Pick<MediaReference, 'mediaId' | 'label' | 'href'>

export interface MediaRepository {
  list(query: MediaQuery): Promise<readonly MediaAsset[]>
  findById(id: string): Promise<MediaAsset | null>
  findByIds(ids: readonly string[]): Promise<readonly MediaAsset[]>
  insert(asset: NewMediaAsset): Promise<MediaAsset>
  updateAltText(id: string, altText: string): Promise<void>
  updateFile(id: string, file: MediaFileChange): Promise<void>
  delete(id: string): Promise<void>
  totalBytes(): Promise<number>
  referencesTo(mediaId: string): Promise<readonly MediaReference[]>
  replaceReferences(
    owner: MediaOwner,
    references: readonly OwnedReference[],
  ): Promise<void>
}

export type StoredBlob = {
  readonly url: string
  readonly pathname: string
  readonly contentType: string
  readonly sizeBytes: number
}

/** The file store: Vercel Blob in production. */
export interface BlobStorage {
  find(url: string): Promise<StoredBlob | null>
  remove(url: string): Promise<void>
  /** The file as text, to look inside an SVG before it is accepted. */
  readText(url: string): Promise<string | null>
}
