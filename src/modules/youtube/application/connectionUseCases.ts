import { err, ok, type Clock, type Result } from '@shared/domain'

import type { YouTubeConnection } from '../domain/youtubeConnection'
import type {
  ChannelInfo,
  YouTubeApi,
  YouTubeConnectionRepository,
} from '../domain/youtubePorts'

export type Actor = { readonly id: string; readonly role: 'admin' | 'editor' }

export type ConnectionDeps = {
  readonly connections: YouTubeConnectionRepository
  readonly api: YouTubeApi
  readonly clock: Clock
}

export type ConnectionError =
  | { readonly code: 'FORBIDDEN' }
  | { readonly code: 'GOOGLE_REFUSED'; readonly detail: string }
  /** Google kept an older grant; removing access in the Google account fixes it. */
  | { readonly code: 'NO_REFRESH_TOKEN' }
  | { readonly code: 'NO_CHANNEL' }

export type CallbackInput = {
  readonly code: string
  readonly redirectUri: string
  readonly codeVerifier: string
}

export const getConnection = (
  deps: Pick<ConnectionDeps, 'connections'>,
): Promise<YouTubeConnection | null> => deps.connections.find()

/** Only an administrator links or unlinks the company channel. */
export const canManageConnection = (actor: Actor): boolean =>
  actor.role === 'admin'

/**
 * Trades Google's one-time code for a refresh token, reads which channel it
 * belongs to and keeps both. Any earlier connection is replaced.
 */
export const completeConnection = async (
  deps: ConnectionDeps,
  actor: Actor,
  input: CallbackInput,
): Promise<Result<ChannelInfo, ConnectionError>> => {
  if (!canManageConnection(actor)) return err({ code: 'FORBIDDEN' })
  const tokens = await deps.api.exchangeCode(input)
  if (!tokens.ok) {
    return err({ code: 'GOOGLE_REFUSED', detail: tokens.error.detail })
  }
  if (tokens.value.refreshToken === '') return err({ code: 'NO_REFRESH_TOKEN' })
  const channel = await deps.api.channel(tokens.value.accessToken)
  if (!channel.ok) {
    return channel.error.code === 'REJECTED'
      ? err({ code: 'NO_CHANNEL' })
      : err({ code: 'GOOGLE_REFUSED', detail: channel.error.detail })
  }
  await deps.connections.save({
    channelId: channel.value.id,
    channelTitle: channel.value.title,
    refreshToken: tokens.value.refreshToken,
    connectedAt: deps.clock(),
    connectedById: actor.id,
  })
  return ok(channel.value)
}

/** Forgets the channel here and asks Google to drop the token too. */
export const disconnect = async (
  deps: ConnectionDeps,
  actor: Actor,
): Promise<Result<void, ConnectionError>> => {
  if (!canManageConnection(actor)) return err({ code: 'FORBIDDEN' })
  const token = await deps.connections.refreshToken()
  if (token) await deps.api.revoke(token).catch(() => undefined)
  await deps.connections.remove()
  return ok(undefined)
}
