import 'server-only'
import { createHash, timingSafeEqual } from 'node:crypto'

import { getCurrentSession } from '@modules/auth'
import { generateToken } from '@shared/infrastructure/security'

import {
  canManageConnection,
  completeConnection,
  type ConnectionError,
} from '../application/connectionUseCases'
import {
  getConnectionDeps,
  isYouTubeConfigured,
  YOUTUBE_ADMIN_PATH,
} from '../composition'
import { OAUTH_CALLBACK_PATH } from '../domain/youtubeConnection'
import type { ConnectionNotice } from './youtubeLabels'

const STATE_COOKIE = 'navike21_youtube_oauth'
const STATE_MAX_AGE_SECONDS = 10 * 60

const cookieAttributes = (maxAge: number): string =>
  [
    `Path=${OAUTH_CALLBACK_PATH}`,
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
    ...(process.env.NODE_ENV === 'production' ? ['Secure'] : []),
  ].join('; ')

const backToScreen = (
  request: Request,
  notice: ConnectionNotice,
  clearCookie = false,
): Response => {
  const url = new URL(YOUTUBE_ADMIN_PATH, request.url)
  url.searchParams.set('youtube', notice)
  const headers = new Headers({ Location: url.toString() })
  if (clearCookie) {
    headers.append('Set-Cookie', `${STATE_COOKIE}=; ${cookieAttributes(0)}`)
  }
  return new Response(null, { status: 303, headers })
}

const challengeOf = (verifier: string): string =>
  createHash('sha256').update(verifier).digest('base64url')

/** Google must send the browser back to the same host that started. */
const callbackUri = (request: Request): string =>
  new URL(OAUTH_CALLBACK_PATH, request.url).toString()

const readCookie = (request: Request, name: string): string | undefined => {
  const header = request.headers.get('cookie') ?? ''
  for (const part of header.split(';')) {
    const [key, ...value] = part.trim().split('=')
    if (key === name) return value.join('=')
  }
  return undefined
}

const sameText = (a: string, b: string): boolean => {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

/**
 * GET /admin/youtube/conectar: sends an administrator to Google's sign-in.
 * A random state and a PKCE verifier travel in a short-lived cookie.
 */
export const startYouTubeConnection = async (
  request: Request,
): Promise<Response> => {
  const session = await getCurrentSession()
  if (!session || !canManageConnection(session.user)) {
    return backToScreen(request, 'sin-permiso')
  }
  if (!isYouTubeConfigured()) return backToScreen(request, 'sin-configurar')
  const state = generateToken()
  const verifier = generateToken()
  const url = getConnectionDeps().api.authorizationUrl({
    redirectUri: callbackUri(request),
    state,
    codeChallenge: challengeOf(verifier),
  })
  const headers = new Headers({ Location: url.toString() })
  headers.append(
    'Set-Cookie',
    `${STATE_COOKIE}=${state}.${verifier}; ${cookieAttributes(STATE_MAX_AGE_SECONDS)}`,
  )
  return new Response(null, { status: 303, headers })
}

const NOTICE_BY_ERROR: Record<ConnectionError['code'], ConnectionNotice> = {
  FORBIDDEN: 'sin-permiso',
  GOOGLE_REFUSED: 'error',
  NO_REFRESH_TOKEN: 'sin-token',
  NO_CHANNEL: 'sin-canal',
}

type CallbackParams =
  | { readonly ok: true; readonly code: string; readonly verifier: string }
  | { readonly ok: false; readonly notice: ConnectionNotice }

/** Google's answer must carry the state this browser was given. */
const readCallback = (request: Request): CallbackParams => {
  const params = new URL(request.url).searchParams
  if (params.get('error')) return { ok: false, notice: 'cancelado' }
  const [state, verifier] = (readCookie(request, STATE_COOKIE) ?? '').split('.')
  const code = params.get('code')
  const returnedState = params.get('state') ?? ''
  if (!state || !verifier || !code || !sameText(state, returnedState)) {
    return { ok: false, notice: 'vencido' }
  }
  return { ok: true, code, verifier }
}

/** GET /api/youtube/oauth/callback: Google's answer after the sign-in. */
export const finishYouTubeConnection = async (
  request: Request,
): Promise<Response> => {
  const callback = readCallback(request)
  if (!callback.ok) return backToScreen(request, callback.notice, true)
  const session = await getCurrentSession()
  if (!session) return backToScreen(request, 'sin-permiso', true)
  if (!isYouTubeConfigured()) {
    return backToScreen(request, 'sin-configurar', true)
  }
  const result = await completeConnection(getConnectionDeps(), session.user, {
    code: callback.code,
    redirectUri: callbackUri(request),
    codeVerifier: callback.verifier,
  })
  return backToScreen(
    request,
    result.ok ? 'conectado' : NOTICE_BY_ERROR[result.error.code],
    true,
  )
}
