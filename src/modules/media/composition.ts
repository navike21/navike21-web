import 'server-only'
import { readBlobEnv } from '@shared/infrastructure/config'
import { getDatabase } from '@shared/infrastructure/database'

import type { MediaDeps } from './application/mediaUseCases'
import { createDrizzleMediaRepository } from './infrastructure/drizzleMediaRepository'
import {
  createBlobUrlCheck,
  createVercelBlobStorage,
} from './infrastructure/vercelBlobStorage'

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
