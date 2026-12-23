import 'server-only'
import {
  contactAutoReplyEmail,
  contactNotificationEmail,
  type ContactMessage as EmailContact,
  type TemplateMailer,
} from '@shared/infrastructure/mail'

import { SERVICE_LABELS, type ContactMessage } from '../domain/message'
import type { ContactNotifier } from '../domain/messagePorts'

type NotifierConfig = {
  readonly mailer: TemplateMailer
  /** Where the team receives the notice; null skips it. */
  readonly teamInbox: () => Promise<string | null>
  readonly inboxUrl: (id: string) => URL
  /** Read when sending, so a number changed in Ajustes is used at once. */
  readonly whatsappUrl: () => Promise<URL>
  readonly projectsUrl: URL
}

const toEmailContact = (message: ContactMessage): EmailContact => ({
  name: message.name,
  ...(message.email ? { email: message.email } : {}),
  ...(message.phone ? { phone: message.phone } : {}),
  ...(message.service === 'unsure'
    ? {}
    : { service: SERVICE_LABELS[message.service] }),
  message: message.body,
  receivedAt: message.createdAt,
})

export const createContactNotifier = (
  config: NotifierConfig,
): ContactNotifier => ({
  async notifyTeam(message) {
    const to = await config.teamInbox()
    if (!to) return false
    return config.mailer.send(
      to,
      contactNotificationEmail(toEmailContact(message), {
        inboxUrl: config.inboxUrl(message.id),
      }),
      message.email ? { replyTo: message.email } : {},
    )
  },
  async sendAutoReply(message) {
    return config.mailer.send(
      message.email,
      contactAutoReplyEmail(toEmailContact(message), {
        whatsappUrl: await config.whatsappUrl(),
        projectsUrl: config.projectsUrl,
      }),
    )
  },
})
