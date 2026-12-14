import { err, ok, type Result } from '@shared/domain'

import type { AuthError } from './authErrors'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from './authPolicy'

export const checkPasswordStrength = (
  password: string,
): Result<void, AuthError> =>
  password.length >= PASSWORD_MIN_LENGTH &&
  password.length <= PASSWORD_MAX_LENGTH
    ? ok(undefined)
    : err({ code: 'WEAK_PASSWORD' })
