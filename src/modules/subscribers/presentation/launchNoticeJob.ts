import 'server-only'
import { handleSchedule } from '@vercel/schedules'

import { sendLaunchNotices } from '../application/launchNoticeUseCases'
import { getLaunchNoticeDeps } from '../composition'

const DAY_MS = 24 * 60 * 60 * 1000
/** Batches per run; 25 people each, far above today's list. */
const MAX_ROUNDS = 20

/** True only for the run planned on launch day, not on later years. */
export const isLaunchDayRun = (scheduledAt: Date, launchAt: Date): boolean => {
  const sinceLaunch = scheduledAt.getTime() - launchAt.getTime()
  return sinceLaunch >= 0 && sinceLaunch < DAY_MS
}

/** Sends batches until no one is left, a batch sends nothing or the cap hits. */
export const runLaunchNotice = async (scheduledAt: Date): Promise<void> => {
  const deps = getLaunchNoticeDeps()
  if (!isLaunchDayRun(scheduledAt, deps.launchAt)) return
  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const result = await sendLaunchNotices(deps)
    if (!result.ok || result.value.sent === 0 || result.value.remaining === 0) {
      return
    }
  }
}

/**
 * Private handler of the "aviso-de-apertura" schedule (vercel.json), on
 * January 1 at 9:00 in Lima. Only Vercel's scheduler can call it. The admin
 * button in Suscriptores stays as a fallback; claims stop double sends.
 */
export const launchNoticeJob = handleSchedule(async (metadata) => {
  await runLaunchNotice(metadata.scheduledAt)
})
