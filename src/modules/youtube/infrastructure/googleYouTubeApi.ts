import 'server-only'
import { err, ok, type Result } from '@shared/domain'

import { YOUTUBE_SCOPES } from '../domain/youtubeConnection'
import type {
  RemoteVideoStatus,
  VideoUpload,
  YouTubeApi,
  YouTubeError,
  YouTubeErrorCode,
} from '../domain/youtubePorts'

type Fetch = typeof fetch

export const GOOGLE_URLS = {
  authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
  token: 'https://oauth2.googleapis.com/token',
  revoke: 'https://oauth2.googleapis.com/revoke',
  channels: 'https://www.googleapis.com/youtube/v3/channels',
  videos: 'https://www.googleapis.com/youtube/v3/videos',
  upload: 'https://www.googleapis.com/upload/youtube/v3/videos',
} as const

/** Reasons YouTube gives for a used-up quota, per project or per channel. */
const QUOTA_REASONS = new Set([
  'quotaExceeded',
  'dailyLimitExceeded',
  'rateLimitExceeded',
  'userRateLimitExceeded',
  'uploadLimitExceeded',
])

/** Google answers errors in two shapes: OAuth ("invalid_grant") and the API's. */
type GoogleErrorBody = {
  readonly oauthError: string
  readonly reason: string
  readonly message: string
}

const readJson = async (response: Response): Promise<unknown> => {
  try {
    return await response.json()
  } catch {
    return null
  }
}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null
    ? Object.fromEntries(Object.entries(value))
    : {}

const text = (value: unknown): string =>
  typeof value === 'string' ? value : ''

const parseErrorBody = (raw: unknown): GoogleErrorBody => {
  const record = asRecord(raw)
  const error = record['error']
  if (typeof error === 'string') {
    return {
      oauthError: error,
      reason: '',
      message: text(record['error_description']),
    }
  }
  const inner = asRecord(error)
  const errors = inner['errors']
  const first = Array.isArray(errors) ? asRecord(errors[0]) : {}
  return {
    oauthError: '',
    reason: text(first['reason']),
    message: text(inner['message']),
  }
}

const describe = (body: GoogleErrorBody, status: number): string => {
  const label = body.oauthError || body.reason
  const message = body.message || `HTTP ${status}`
  return label ? `${label}: ${message}` : message
}

const codeFor = (body: GoogleErrorBody, status: number): YouTubeErrorCode => {
  if (body.oauthError === 'invalid_grant' || status === 401) {
    return 'AUTH_REVOKED'
  }
  if (QUOTA_REASONS.has(body.reason) || status === 429) return 'QUOTA'
  if (status >= 500) return 'TEMPORARY'
  return 'REJECTED'
}

/** Turns a Google error answer into our error, with a readable detail. */
export const googleError = async (
  response: Response,
): Promise<YouTubeError> => {
  const body = parseErrorBody(await readJson(response))
  return {
    code: codeFor(body, response.status),
    detail: describe(body, response.status),
  }
}

const networkError = (error: unknown): YouTubeError => ({
  code: 'TEMPORARY',
  detail: error instanceof Error ? error.message : 'Sin conexión con Google',
})

const uploadMetadata = ({ details }: VideoUpload) => ({
  snippet: {
    title: details.title,
    description: details.description,
    tags: [...details.tags],
    categoryId: details.categoryId,
    defaultLanguage: 'es',
    defaultAudioLanguage: 'es',
  },
  status: {
    privacyStatus: 'private',
    publishAt: details.publishAt.toISOString(),
    selfDeclaredMadeForKids: details.madeForKids,
    containsSyntheticMedia: details.containsSyntheticMedia,
    embeddable: true,
  },
})

const toRemoteStatus = (item: unknown): RemoteVideoStatus => {
  const record = asRecord(item)
  const status = asRecord(record['status'])
  const reason =
    text(status['rejectionReason']) || text(status['failureReason'])
  return {
    id: text(record['id']),
    uploadStatus: text(status['uploadStatus']),
    privacyStatus: text(status['privacyStatus']),
    reason: reason === '' ? null : reason,
  }
}

const itemsOf = (body: unknown): readonly unknown[] => {
  const items = asRecord(body)['items']
  return Array.isArray(items) ? items : []
}

const bearer = (accessToken: string) => ({
  Authorization: `Bearer ${accessToken}`,
})

/**
 * YouTube Data API v3 and Google OAuth over plain fetch: the handful of calls
 * the gestor needs do not justify Google's client library.
 */
export const createGoogleYouTubeApi = (options: {
  readonly clientId: string
  readonly clientSecret: string
  readonly fetcher?: Fetch
}): YouTubeApi => {
  const fetcher = options.fetcher ?? fetch

  const call = async (
    input: string | URL,
    init: RequestInit,
  ): Promise<Result<Response, YouTubeError>> => {
    try {
      const response = await fetcher(input, { ...init, cache: 'no-store' })
      return response.ok ? ok(response) : err(await googleError(response))
    } catch (error) {
      return err(networkError(error))
    }
  }

  const tokenRequest = (params: Record<string, string>) =>
    call(GOOGLE_URLS.token, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: options.clientId,
        client_secret: options.clientSecret,
        ...params,
      }),
    })

  return {
    authorizationUrl({ redirectUri, state, codeChallenge }) {
      const url = new URL(GOOGLE_URLS.authorize)
      url.search = new URLSearchParams({
        client_id: options.clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: YOUTUBE_SCOPES.join(' '),
        access_type: 'offline',
        // Always ask, so Google sends a refresh token on every connection.
        prompt: 'consent',
        include_granted_scopes: 'true',
        state,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256',
      }).toString()
      return url
    },

    async exchangeCode({ code, redirectUri, codeVerifier }) {
      const response = await tokenRequest({
        code,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
        code_verifier: codeVerifier,
      })
      if (!response.ok) return response
      const body = asRecord(await readJson(response.value))
      return ok({
        accessToken: text(body['access_token']),
        refreshToken: text(body['refresh_token']),
      })
    },

    async accessToken(refreshToken) {
      const response = await tokenRequest({
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      })
      if (!response.ok) return response
      const token = text(
        asRecord(await readJson(response.value))['access_token'],
      )
      return token === ''
        ? err({ code: 'TEMPORARY', detail: 'Google no devolvió un token' })
        : ok(token)
    },

    async channel(accessToken) {
      const url = new URL(GOOGLE_URLS.channels)
      url.search = 'part=snippet&mine=true'
      const response = await call(url, { headers: bearer(accessToken) })
      if (!response.ok) return response
      const first = asRecord(itemsOf(await readJson(response.value))[0])
      const id = text(first['id'])
      if (id === '') {
        return err({ code: 'REJECTED', detail: 'La cuenta no tiene canal' })
      }
      return ok({ id, title: text(asRecord(first['snippet'])['title']) || id })
    },

    async upload(accessToken, video) {
      const start = new URL(GOOGLE_URLS.upload)
      start.search = 'uploadType=resumable&part=snippet,status'
      const session = await call(start, {
        method: 'POST',
        headers: {
          ...bearer(accessToken),
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Length': String(video.bytes.byteLength),
          'X-Upload-Content-Type': video.contentType,
        },
        body: JSON.stringify(uploadMetadata(video)),
      })
      if (!session.ok) return session
      const location = session.value.headers.get('location')
      if (!location) {
        return err({ code: 'TEMPORARY', detail: 'YouTube no abrió la subida' })
      }
      const sent = await call(location, {
        method: 'PUT',
        headers: { ...bearer(accessToken), 'Content-Type': video.contentType },
        body: video.bytes,
      })
      if (!sent.ok) return sent
      const id = text(asRecord(await readJson(sent.value))['id'])
      return id === ''
        ? err({ code: 'TEMPORARY', detail: 'YouTube no devolvió el video' })
        : ok(id)
    },

    async statuses(accessToken, ids) {
      if (ids.length === 0) return ok([])
      const url = new URL(GOOGLE_URLS.videos)
      url.search = new URLSearchParams({
        part: 'status',
        id: ids.join(','),
        maxResults: String(ids.length),
      }).toString()
      const response = await call(url, { headers: bearer(accessToken) })
      if (!response.ok) return response
      return ok(itemsOf(await readJson(response.value)).map(toRemoteStatus))
    },

    async revoke(token) {
      await call(GOOGLE_URLS.revoke, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ token }),
      })
    },
  }
}
