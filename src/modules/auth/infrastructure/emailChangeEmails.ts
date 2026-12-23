import 'server-only'
import {
  emailChangeConfirmEmail,
  emailChangedNoticeEmail,
  type TemplateMailer,
} from '@shared/infrastructure/mail'

import type { EmailChangeSender } from '../domain/authPorts'

export const createEmailChangeSender = (
  mailer: TemplateMailer,
): EmailChangeSender => ({
  sendConfirmation: ({ to, name, link, expiresAt }) =>
    mailer.send(
      to,
      emailChangeConfirmEmail({ name, newEmail: to, link, expiresAt }),
    ),
  sendNotice: ({ to, name, newEmail, changedAt }) =>
    mailer.send(
      to,
      emailChangedNoticeEmail({ name, oldEmail: to, newEmail, changedAt }),
    ),
})
