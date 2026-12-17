import 'server-only'
import {
  passwordChangedEmail,
  type TemplateMailer,
} from '@shared/infrastructure/mail'

import type { PasswordChangedSender } from '../domain/authPorts'

export const createPasswordChangedSender = (
  mailer: TemplateMailer,
  recoverUrl: () => URL,
): PasswordChangedSender => ({
  send: ({ to, name, changedAt }) =>
    mailer.send(
      to,
      passwordChangedEmail({
        name,
        email: to,
        changedAt,
        recoverUrl: recoverUrl(),
      }),
    ),
})
