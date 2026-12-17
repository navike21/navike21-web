import type { Mailer } from '@shared/domain'

import { renderEmail, type EmailTemplate } from './emailLayout'

type SendOptions = {
  readonly replyTo?: string
}

export interface TemplateMailer {
  /** False when SMTP is not configured or the message could not be sent. */
  send(
    to: string,
    template: EmailTemplate,
    options?: SendOptions,
  ): Promise<boolean>
}

/** Renders a template with the site URL (for images and links) and sends it. */
export const createTemplateMailer = (
  getMailer: () => Mailer | null,
  getSiteUrl: () => URL,
): TemplateMailer => ({
  async send(to, template, options = {}) {
    const mailer = getMailer()
    if (!mailer) return false
    const sent = await mailer.send({
      to,
      ...renderEmail(template, getSiteUrl()),
      ...(options.replyTo ? { replyTo: options.replyTo } : {}),
    })
    return sent.ok
  },
})
