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
