import 'server-only'
import {
  launchNoticeEmail,
  type TemplateMailer,
} from '@shared/infrastructure/mail'

import type { LaunchNoticeSender } from '../domain/subscriberPorts'

export const createLaunchNoticeSender = (
  mailer: TemplateMailer,
  siteUrl: URL,
): LaunchNoticeSender => ({
  send: ({ email, name }) =>
    mailer.send(
      email,
      launchNoticeEmail({ ...(name ? { name } : {}), siteUrl }),
    ),
})
