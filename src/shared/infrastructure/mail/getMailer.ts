import 'server-only'
import type { Mailer } from '@shared/domain'
import { readSmtpEnv } from '@shared/infrastructure/config'

import { createSmtpMailer } from './smtpMailer'

/** Returns null while SMTP is not configured, so callers can report it. */
export const getMailer = (): Mailer | null => {
  try {
    return createSmtpMailer(readSmtpEnv())
  } catch {
    return null
  }
}
