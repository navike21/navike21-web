import 'server-only'
import { systemClock } from '@shared/domain'
import { readSessionEnv } from '@shared/infrastructure/config'
import { getDatabase } from '@shared/infrastructure/database'
import { hashWithSecret } from '@shared/infrastructure/security'

import type { SubscriberDeps } from './application/subscriberUseCases'
import { createDrizzleSubscriberRepository } from './infrastructure/drizzleSubscriberRepository'

export const getSubscriberDeps = (): SubscriberDeps => ({
  subscribers: createDrizzleSubscriberRepository(getDatabase()),
  clock: systemClock,
})

export const hashVisitorIp = (ip: string): string =>
  hashWithSecret(ip, readSessionEnv().SESSION_SECRET)
