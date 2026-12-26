import 'server-only'
import { handleSchedule } from '@vercel/schedules'

import { purgeExpiredMessages } from '../application/contactUseCases'
import { getContactDeps } from '../composition'

/**
 * Private handler of the daily "limpieza-de-mensajes" schedule (vercel.json).
 * Only Vercel's scheduler can call it: it has no public URL.
 */
export const purgeExpiredMessagesJob = handleSchedule(async () => {
  await purgeExpiredMessages(getContactDeps())
})
