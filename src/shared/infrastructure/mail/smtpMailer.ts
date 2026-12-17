import 'server-only'
import { err, ok, type Mailer, type MailMessage } from '@shared/domain'
import type { SmtpEnv } from '@shared/infrastructure/config'
import { createTransport } from 'nodemailer'

const SECURE_SMTP_PORT = 465

export const createSmtpMailer = (env: SmtpEnv): Mailer => {
  const transport = createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === SECURE_SMTP_PORT,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
  })

  return {
    async send(message: MailMessage) {
      try {
        await transport.sendMail({ from: env.SMTP_FROM, ...message })
        return ok(undefined)
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Unknown error'
        return err({ code: 'MAIL_NOT_SENT', reason })
      }
    },
  }
}
