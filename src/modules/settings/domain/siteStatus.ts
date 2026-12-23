/** Same values as SITE_MODE, which stays as the fallback. */
export const SITE_STATUS_MODES = ['live', 'coming_soon', 'maintenance'] as const
export type SiteStatusMode = (typeof SITE_STATUS_MODES)[number]

/** What the public site shows, chosen in the gestor. One row per environment. */
export type SiteStatus = {
  readonly mode: SiteStatusMode
  /** Only for maintenance: when the site should be back, shown to visitors. */
  readonly maintenanceUntil: Date | null
  readonly updatedAt: Date
  readonly updatedBy: string | null
}

export type SiteStatusChange = {
  readonly mode: SiteStatusMode
  readonly maintenanceUntil: Date | null
  readonly changedAt: Date
  readonly changedBy: string | null
}

export type SiteStatusInput = {
  readonly mode: SiteStatusMode
  readonly maintenanceUntil: Date | null
}

/** The return time only means something during maintenance. */
export const tidyStatus = (input: SiteStatusInput): SiteStatusInput => ({
  mode: input.mode,
  maintenanceUntil:
    input.mode === 'maintenance' ? input.maintenanceUntil : null,
})
