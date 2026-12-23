import 'server-only'
import { readSiteEnv } from '@shared/infrastructure/config'
import { getDatabase } from '@shared/infrastructure/database'

import {
  createModeReader,
  loadSiteStatus,
  type SettingsDeps,
} from './application/settingsUseCases'
import type { SiteStatus } from './domain/siteStatus'
import { createDrizzleSiteStatusRepository } from './infrastructure/drizzleSiteStatusRepository'

export const getSettingsDeps = (): SettingsDeps => ({
  status: createDrizzleSiteStatusRepository(getDatabase()),
  clock: () => new Date(),
})

/** 30 seconds: how long a saved change can take to reach every visitor. */
const MODE_TTL_MS = 30_000

/** The public site's mode, from the gestor, with SITE_MODE as the fallback. */
export const getSiteMode = createModeReader({
  read: async () => (await loadSiteStatus(getSettingsDeps()))?.mode ?? null,
  fallback: () => readSiteEnv().mode,
  now: () => Date.now(),
  ttlMs: MODE_TTL_MS,
})

/** The status for the maintenance page; SITE_* variables when none is saved. */
export const readPublicSiteStatus = async (): Promise<
  Pick<SiteStatus, 'mode' | 'maintenanceUntil'>
> => {
  try {
    const saved = await loadSiteStatus(getSettingsDeps())
    if (saved) return saved
  } catch {
    // The database did not answer: the variables still say something useful.
  }
  return readSiteEnv()
}
