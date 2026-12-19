import 'server-only'
import { SITE_CONTACT, whatsappUrl } from '@modules/site'
import { systemClock } from '@shared/domain'
import {
  readAppEnv,
  readSessionEnv,
  readSmtpEnv,
} from '@shared/infrastructure/config'
import { getDatabase } from '@shared/infrastructure/database'
import { createTemplateMailer, getMailer } from '@shared/infrastructure/mail'
import { hashWithSecret } from '@shared/infrastructure/security'

import type { ContactDeps } from './application/contactUseCases'
import { createContactNotifier } from './infrastructure/contactNotifier'
import { createDrizzleMessageRepository } from './infrastructure/drizzleMessageRepository'

/** CONTACT_INBOX_EMAIL when set, otherwise the SMTP mailbox itself. */
const teamInbox = (): string | null => {
  const configured = process.env['CONTACT_INBOX_EMAIL']?.trim()
  if (configured) return configured
  try {
    return readSmtpEnv().SMTP_USER
  } catch {
    return null
  }
}

export const getContactDeps = (): ContactDeps => {
  const { appUrl, publicUrl } = readAppEnv()
  return {
    messages: createDrizzleMessageRepository(getDatabase()),
    notifier: createContactNotifier({
      mailer: createTemplateMailer(getMailer, () => publicUrl),
      teamInbox,
      inboxUrl: (id) => new URL(`/admin/mensajes?id=${id}`, appUrl),
      whatsappUrl: new URL(whatsappUrl(SITE_CONTACT.whatsappNumber)),
      projectsUrl: new URL('/proyectos', publicUrl),
    }),
    clock: systemClock,
  }
}

export const hashSenderIp = (ip: string): string =>
  hashWithSecret(ip, readSessionEnv().SESSION_SECRET)
