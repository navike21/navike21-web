import 'server-only'
import { systemClock } from '@shared/domain'
import {
  LAUNCH_AT,
  readAppEnv,
  readSessionEnv,
} from '@shared/infrastructure/config'
import { getDatabase } from '@shared/infrastructure/database'
import { createTemplateMailer, getMailer } from '@shared/infrastructure/mail'
import { hashWithSecret } from '@shared/infrastructure/security'

import type { LaunchNoticeDeps } from './application/launchNoticeUseCases'
import type { SubscriberDeps } from './application/subscriberUseCases'
import { createDrizzleSubscriberRepository } from './infrastructure/drizzleSubscriberRepository'
import { createLaunchNoticeSender } from './infrastructure/launchNoticeEmail'

export const getSubscriberDeps = (): SubscriberDeps => ({
  subscribers: createDrizzleSubscriberRepository(getDatabase()),
  clock: systemClock,
})

export const getLaunchNoticeDeps = (): LaunchNoticeDeps => {
  const { publicUrl } = readAppEnv()
  return {
    subscribers: createDrizzleSubscriberRepository(getDatabase()),
    notices: createLaunchNoticeSender(
      createTemplateMailer(getMailer, () => publicUrl),
      publicUrl,
    ),
    clock: systemClock,
    launchAt: LAUNCH_AT,
  }
}

export const hashVisitorIp = (ip: string): string =>
  hashWithSecret(ip, readSessionEnv().SESSION_SECRET)
