import 'server-only'
import { getMediaCatalog } from '@modules/media'
import { modeAtLaunch, readSiteEnv } from '@shared/infrastructure/config'
import { getDatabase } from '@shared/infrastructure/database'

import {
  createModeReader,
  loadSiteStatus,
  SETTINGS_ADMIN_PATH,
  type SettingsDeps,
} from './application/settingsUseCases'
import type { SiteStatus } from './domain/siteStatus'
import { createDrizzleSiteSettingsRepository } from './infrastructure/drizzleSiteSettingsRepository'
import { createDrizzleSiteStatusRepository } from './infrastructure/drizzleSiteStatusRepository'

/** media_references needs an owner id: the one row of site_settings. */
const SITE_SETTINGS_OWNER_ID = '00000000-0000-4000-8000-000000000001'

export const getSettingsDeps = (): SettingsDeps => {
  const db = getDatabase()
  const catalog = getMediaCatalog()
  return {
    status: createDrizzleSiteStatusRepository(db),
    settings: createDrizzleSiteSettingsRepository(db),
    media: {
      findExisting: catalog.findExisting,
      syncShareImage: (mediaId) =>
        catalog.syncReferences(
          { ownerType: 'site', ownerId: SITE_SETTINGS_OWNER_ID },
          mediaId
            ? [
                {
                  mediaId,
                  label: 'Ajustes · Imagen para compartir',
                  href: SETTINGS_ADMIN_PATH,
                },
              ]
            : [],
        ),
    },
    clock: () => new Date(),
  }
}

/** 30 seconds: how long a saved change can take to reach every visitor. */
const MODE_TTL_MS = 30_000

/** The public site's mode, from the gestor, with SITE_MODE as the fallback. */
const statusDeps = () => ({
  status: createDrizzleSiteStatusRepository(getDatabase()),
})

const readSavedMode = createModeReader({
  read: async () => (await loadSiteStatus(statusDeps()))?.mode ?? null,
  fallback: () => readSiteEnv().mode,
  now: () => Date.now(),
  ttlMs: MODE_TTL_MS,
})

/** From the launch on, En construcción counts as Normal (see modeAtLaunch). */
export const getSiteMode = async (
  waitUntil?: (promise: Promise<unknown>) => void,
) => modeAtLaunch(await readSavedMode(waitUntil), new Date())

/** The status for the maintenance page; SITE_* variables when none is saved. */
export const readPublicSiteStatus = async (): Promise<
  Pick<SiteStatus, 'mode' | 'maintenanceUntil'>
> => {
  try {
    const saved = await loadSiteStatus(statusDeps())
    if (saved) return saved
  } catch {
    // The database did not answer: the variables still say something useful.
  }
  return readSiteEnv()
}
