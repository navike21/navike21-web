import { DAY_MS, HOUR_MS, MINUTE_MS } from '@shared/domain'

export const SESSION_TTL_MS = 30 * DAY_MS
export const SESSION_RENEW_THRESHOLD_MS = 15 * DAY_MS

export const MAX_FAILED_SIGN_INS = 5
export const SIGN_IN_LOCK_WINDOW_MS = 15 * MINUTE_MS

export const PASSWORD_MIN_LENGTH = 12
export const PASSWORD_MAX_LENGTH = 128

/** Activity refreshes a session's last seen time at most this often. */
export const SESSION_TOUCH_INTERVAL_MS = 60 * MINUTE_MS

export const ACCOUNT_TOKEN_PURPOSES = [
  'password_reset',
  'invitation',
  'email_change',
] as const
export type AccountTokenPurpose = (typeof ACCOUNT_TOKEN_PURPOSES)[number]
/** The links that end in a new password. */
export type PasswordTokenPurpose = Exclude<AccountTokenPurpose, 'email_change'>

export const NAME_MAX_LENGTH = 80

export const ACCOUNT_TOKEN_TTL_MS: Record<AccountTokenPurpose, number> = {
  password_reset: HOUR_MS,
  invitation: 48 * HOUR_MS,
  email_change: 24 * HOUR_MS,
}
