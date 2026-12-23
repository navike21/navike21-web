import 'server-only'
import { SESSION_COOKIE_NAME } from '@shared/infrastructure/security'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'

import {
  validateSession,
  type ValidatedSession,
} from '../application/authUseCases'
import { ADMIN_ROUTES, getAuthDeps } from '../composition'
import type { SessionOrigin } from '../domain/session'
import { canManageUsers, type User } from '../domain/user'

export const readSessionToken = async (): Promise<string | undefined> =>
  (await cookies()).get(SESSION_COOKIE_NAME)?.value

export const getCurrentSession = cache(
  async (): Promise<ValidatedSession | null> => {
    const token = await readSessionToken()
    return token ? validateSession(getAuthDeps(), token) : null
  },
)

export const requireUser = async (): Promise<User> => {
  const session = await getCurrentSession()
  if (!session) redirect(ADMIN_ROUTES.signIn)
  return session.user
}

export const requireUserManager = async (): Promise<User> => {
  const user = await requireUser()
  if (!canManageUsers(user.role)) redirect('/admin')
  return user
}

const UNKNOWN_IP = 'unknown'

export const readClientIp = async (): Promise<string> => {
  const requestHeaders = await headers()
  const forwarded = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || requestHeaders.get('x-real-ip') || UNKNOWN_IP
}

const USER_AGENT_MAX_LENGTH = 300
const CITY_MAX_LENGTH = 80

const decodeCity = (value: string | null): string | null => {
  if (!value) return null
  try {
    return decodeURIComponent(value).slice(0, CITY_MAX_LENGTH) || null
  } catch {
    return null
  }
}

/** The browser and the city Vercel reads from the request; no IP is kept. */
export const readSessionOrigin = async (): Promise<SessionOrigin> => {
  const requestHeaders = await headers()
  const userAgent = requestHeaders.get('user-agent')
  return {
    userAgent: userAgent ? userAgent.slice(0, USER_AGENT_MAX_LENGTH) : null,
    city: decodeCity(requestHeaders.get('x-vercel-ip-city')),
  }
}
