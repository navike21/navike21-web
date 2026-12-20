/**
 * What the public site shows, set with the SITE_MODE variable in Vercel.
 * live: the normal site. coming_soon: every public page shows the coming soon
 * page (the privacy policy stays). maintenance: every public page answers 503.
 */
const SITE_MODES = ['live', 'coming_soon', 'maintenance'] as const
export type SiteMode = (typeof SITE_MODES)[number]

const parseSiteMode = (value: string | undefined): SiteMode =>
  SITE_MODES.find((mode) => mode === value?.trim()) ?? 'live'

/** SITE_MAINTENANCE_UNTIL, an ISO date; null when unset or not a date. */
const parseMaintenanceUntil = (value: string | undefined): Date | null => {
  if (!value?.trim()) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export type SiteEnv = {
  readonly mode: SiteMode
  readonly maintenanceUntil: Date | null
}

export const readSiteEnv = (
  source: Readonly<Record<string, string | undefined>> = process.env,
): SiteEnv => ({
  mode: parseSiteMode(source['SITE_MODE']),
  maintenanceUntil: parseMaintenanceUntil(source['SITE_MAINTENANCE_UNTIL']),
})
