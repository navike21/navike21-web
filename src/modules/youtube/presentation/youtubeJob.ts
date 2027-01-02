import 'server-only'
import { handleSchedule } from '@vercel/schedules'

import { reviewScheduled, runDueUploads } from '../application/videoUseCases'
import { getVideoDeps, isYouTubeConfigured } from '../composition'

/** Retries due uploads first, then asks YouTube how the scheduled ones are doing. */
export const runYouTubeJob = async (): Promise<void> => {
  if (!isYouTubeConfigured()) return
  const deps = getVideoDeps()
  await runDueUploads(deps)
  await reviewScheduled(deps)
}

/**
 * Private handler of the "youtube-subidas" schedule (vercel.json), every 30
 * minutes. Only Vercel's scheduler can call it; claims stop double uploads
 * when a run overlaps with the upload started from the form.
 */
export const youtubeJob = handleSchedule(async () => {
  await runYouTubeJob()
})
