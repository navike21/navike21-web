import { err, ok, type Result } from '@shared/domain'

import type { SettingsError } from '../domain/settingsErrors'
import type { SiteStatusRepository } from '../domain/settingsPorts'
import {
  tidyStatus,
  type SiteStatus,
  type SiteStatusChange,
  type SiteStatusInput,
  type SiteStatusMode,
} from '../domain/siteStatus'

export type SettingsDeps = {
  readonly status: SiteStatusRepository
  readonly clock: () => Date
}

type Actor = { readonly id: string; readonly role: 'admin' | 'editor' }

export const SETTINGS_ADMIN_PATH = '/admin/ajustes'

export const loadSiteStatus = (
  deps: Pick<SettingsDeps, 'status'>,
): Promise<SiteStatus | null> => deps.status.find()

export const listStatusChanges = (
  deps: Pick<SettingsDeps, 'status'>,
): Promise<readonly SiteStatusChange[]> => deps.status.recentChanges(5)

/** Only administrators change what the public site shows. */
export const saveSiteStatus = async (
  deps: SettingsDeps,
  actor: Actor,
  input: SiteStatusInput,
): Promise<Result<void, SettingsError>> => {
  if (actor.role !== 'admin') return err({ code: 'FORBIDDEN' })
  const status = tidyStatus(input)
  if (status.maintenanceUntil && status.maintenanceUntil <= deps.clock()) {
    return err({ code: 'UNTIL_IN_PAST' })
  }
  await deps.status.save(status, actor.id)
  return ok(undefined)
}

type ModeReaderOptions = {
  /** The saved mode, or null when there is none. */
  readonly read: () => Promise<SiteStatusMode | null>
  /** SITE_MODE: used when nothing is saved or the database does not answer. */
  readonly fallback: () => SiteStatusMode
  readonly now: () => number
  readonly ttlMs: number
}

/**
 * The mode every public request needs, without a database query each time.
 * A fresh value is returned at once; a stale one too, while it refreshes in
 * the background (so a sleeping database never makes a visitor wait). Only
 * the first request of a new instance waits for the database.
 */
export const createModeReader = ({
  read,
  fallback,
  now,
  ttlMs,
}: ModeReaderOptions) => {
  let cached: { readonly mode: SiteStatusMode; readonly at: number } | null =
    null
  let refreshing: Promise<SiteStatusMode> | null = null

  const refresh = (): Promise<SiteStatusMode> => {
    refreshing ??= read()
      .then((saved) => saved ?? fallback())
      .catch(() => cached?.mode ?? fallback())
      .then((mode) => {
        cached = { mode, at: now() }
        refreshing = null
        return mode
      })
    return refreshing
  }

  /** waitUntil keeps a background refresh alive after the response is sent. */
  return (waitUntil?: (promise: Promise<unknown>) => void) => {
    if (!cached) return refresh()
    if (now() - cached.at >= ttlMs) {
      const pending = refresh()
      waitUntil?.(pending)
    }
    return Promise.resolve(cached.mode)
  }
}
