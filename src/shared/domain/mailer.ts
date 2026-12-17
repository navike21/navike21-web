import type { Result } from './result'

export type MailMessage = {
  readonly to: string
  readonly subject: string
  readonly text: string
  readonly html: string
  /** Where replies go, when it is not the sender. */
  readonly replyTo?: string
}

export type MailError = {
  readonly code: 'MAIL_NOT_SENT'
  readonly reason: string
}

export interface Mailer {
  send(message: MailMessage): Promise<Result<void, MailError>>
}
