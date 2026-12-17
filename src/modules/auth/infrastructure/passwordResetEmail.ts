import 'server-only'
import {
  passwordResetEmail,
  type TemplateMailer,
} from '@shared/infrastructure/mail'

import type { PasswordResetSender } from '../domain/authPorts'

export const createPasswordResetSender = (
  mailer: TemplateMailer,
): PasswordResetSender => ({
  send: ({ to, name, link, expiresAt }) =>
    mailer.send(to, passwordResetEmail({ name, email: to, link, expiresAt })),
})
