import {
  SESSION_RENEW_THRESHOLD_MS,
  SESSION_TOUCH_INTERVAL_MS,
} from './authPolicy'
import type { User } from './user'

/** What the browser told us when the session started; both may be unknown. */
export type SessionOrigin = {
  readonly userAgent: string | null
  readonly city: string | null
}

export type Session = SessionOrigin & {
  readonly id: string
  readonly userId: string
  readonly expiresAt: Date
  readonly lastSeenAt: Date | null
}

export type StoredSession = Session & {
  readonly createdAt: Date
}

export type SessionWithUser = {
  readonly session: Session
  readonly user: User
}

export const isSessionExpired = (session: Session, now: Date): boolean =>
  session.expiresAt.getTime() <= now.getTime()

export const shouldRenewSession = (session: Session, now: Date): boolean =>
  session.expiresAt.getTime() - now.getTime() < SESSION_RENEW_THRESHOLD_MS

export const shouldTouchSession = (session: Session, now: Date): boolean =>
  session.lastSeenAt === null ||
  now.getTime() - session.lastSeenAt.getTime() >= SESSION_TOUCH_INTERVAL_MS
