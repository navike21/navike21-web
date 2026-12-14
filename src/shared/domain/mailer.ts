import type { Result } from './result'

export type MailMessage = {
  readonly to: string
  readonly subject: string
  readonly text: string
  readonly html: string
}

export type MailError = {
  readonly code: 'MAIL_NOT_SENT'
  readonly reason: string
}

export interface Mailer {
  send(message: MailMessage): Promise<Result<void, MailError>>
}
