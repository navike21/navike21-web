import 'server-only'
import { readBlobEnv } from '@shared/infrastructure/config'
import { getDatabase } from '@shared/infrastructure/database'

import {
  syncMediaReferences,
  type MediaDeps,
} from './application/mediaUseCases'
import { DEFAULT_MEDIA_QUERY, type MediaAsset } from './domain/media'
import type { MediaOwner, OwnedReference } from './domain/mediaPorts'
import { createDrizzleMediaRepository } from './infrastructure/drizzleMediaRepository'
import {
  createBlobUrlCheck,
  createVercelBlobStorage,
} from './infrastructure/vercelBlobStorage'

export type MediaCatalog = {
  readonly findExisting: (
    ids: readonly string[],
  ) => Promise<ReadonlySet<string>>
  readonly findByIds: (ids: readonly string[]) => Promise<readonly MediaAsset[]>
  readonly listAll: () => Promise<readonly MediaAsset[]>
  readonly syncReferences: (
    owner: MediaOwner,
    references: readonly OwnedReference[],
  ) => Promise<void>
}

/** False until a Vercel Blob store is connected to the project. */
export const isMediaStorageConfigured = (): boolean =>
  Boolean(process.env['BLOB_READ_WRITE_TOKEN'])

export const readBlobToken = (): string => readBlobEnv().BLOB_READ_WRITE_TOKEN

export const getMediaDeps = (): MediaDeps => {
  const env = readBlobEnv()
  return {
    media: createDrizzleMediaRepository(getDatabase()),
    storage: createVercelBlobStorage(env.BLOB_READ_WRITE_TOKEN),
    isOwnBlobUrl: createBlobUrlCheck(env.publicHost),
  }
}

/** Read-only access to the library for the pages that show images; needs no Blob token. */
export const getMediaCatalog = (): MediaCatalog => {
  const media = createDrizzleMediaRepository(getDatabase())
  return {
    async findExisting(ids) {
      const found = await media.findByIds(ids)
      return new Set(found.map((asset) => asset.id))
    },
    findByIds: (ids) => media.findByIds(ids),
    listAll: () => media.list(DEFAULT_MEDIA_QUERY),
    syncReferences: (owner, references) =>
      syncMediaReferences({ media }, owner, references),
  }
}
