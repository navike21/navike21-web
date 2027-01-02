import 'server-only'
import { readSiteSettings } from '@modules/settings'
import { systemClock } from '@shared/domain'
import {
  readAppEnv,
  readBlobEnv,
  readSmtpEnv,
  readYouTubeEnv,
  type YouTubeEnv,
} from '@shared/infrastructure/config'
import { getDatabase } from '@shared/infrastructure/database'
import { createTemplateMailer, getMailer } from '@shared/infrastructure/mail'

import type { ConnectionDeps } from './application/connectionUseCases'
import type { VideoDeps } from './application/videoUseCases'
import { createBlobVideoStorage } from './infrastructure/blobVideoStorage'
import {
  createDrizzleConnectionRepository,
  createDrizzleVideoRepository,
} from './infrastructure/drizzleYouTubeRepository'
import { createGoogleYouTubeApi } from './infrastructure/googleYouTubeApi'
import { createTokenCipher, keyFromBase64 } from './infrastructure/tokenCipher'
import { createVideoNotifier } from './infrastructure/videoNotifier'

export const YOUTUBE_ADMIN_PATH = '/admin/youtube'

const requireEnv = (): YouTubeEnv => {
  const env = readYouTubeEnv()
  if (!env) throw new Error('YouTube is not configured in this environment')
  return env
}

/** True once YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET and YOUTUBE_TOKEN_KEY are set. */
export const isYouTubeConfigured = (): boolean => readYouTubeEnv() !== null

/** «Avisos de mensajes nuevos a» from Ajustes, then the SMTP mailbox. */
const teamInbox = async (): Promise<string | null> => {
  const { notifyEmail } = await readSiteSettings()
  if (notifyEmail) return notifyEmail
  try {
    return readSmtpEnv().SMTP_USER
  } catch {
    return null
  }
}

export const getConnectionDeps = (): ConnectionDeps => {
  const env = requireEnv()
  return {
    connections: createDrizzleConnectionRepository(
      getDatabase(),
      createTokenCipher(keyFromBase64(env.YOUTUBE_TOKEN_KEY)),
    ),
    api: createGoogleYouTubeApi({
      clientId: env.YOUTUBE_CLIENT_ID,
      clientSecret: env.YOUTUBE_CLIENT_SECRET,
    }),
    clock: systemClock,
  }
}

export const getVideoDeps = (): VideoDeps => {
  const { appUrl, publicUrl } = readAppEnv()
  const blob = readBlobEnv()
  return {
    ...getConnectionDeps(),
    videos: createDrizzleVideoRepository(getDatabase()),
    storage: createBlobVideoStorage({
      token: blob.BLOB_READ_WRITE_TOKEN,
      publicHost: blob.publicHost,
    }),
    notifier: createVideoNotifier({
      mailer: createTemplateMailer(getMailer, () => publicUrl),
      teamInbox,
      screenUrl: new URL(YOUTUBE_ADMIN_PATH, appUrl),
    }),
  }
}

export const readBlobToken = (): string => readBlobEnv().BLOB_READ_WRITE_TOKEN
