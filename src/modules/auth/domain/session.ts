import { SESSION_RENEW_THRESHOLD_MS } from './authPolicy'
import type { User } from './user'

export type Session = {
  readonly id: string
  readonly userId: string
  readonly expiresAt: Date
}

export type SessionWithUser = {
  readonly session: Session
  readonly user: User
}

export const isSessionExpired = (session: Session, now: Date): boolean =>
  session.expiresAt.getTime() <= now.getTime()

export const shouldRenewSession = (session: Session, now: Date): boolean =>
  session.expiresAt.getTime() - now.getTime() < SESSION_RENEW_THRESHOLD_MS
