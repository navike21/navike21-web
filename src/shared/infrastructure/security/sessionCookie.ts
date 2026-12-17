import { DAY_MS } from '@shared/domain/clock'

export const SESSION_COOKIE_NAME = 'n21_session'

/** Upper bound for the cookie; the database decides if the session is valid. */
export const SESSION_COOKIE_MAX_AGE_SECONDS = (30 * DAY_MS) / 1000

export const sessionCookieOptions = (expiresAt: Date) =>
  ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  }) as const
