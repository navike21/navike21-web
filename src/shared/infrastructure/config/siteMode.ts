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

/**
 * Browsers with this cookie see the site as if SITE_MODE were live, so the team
 * can keep building and testing behind a status screen. Set from the gestor.
 */
export const STATUS_BYPASS_COOKIE = 'navike21_sin_estado'

/** Only in development and Vercel previews: production always shows its status screen. */
export const isStatusBypassAllowed = (
  source: Readonly<Record<string, string | undefined>> = process.env,
): boolean => source['VERCEL_ENV'] !== 'production'

export const readSiteEnv = (
  source: Readonly<Record<string, string | undefined>> = process.env,
): SiteEnv => ({
  mode: parseSiteMode(source['SITE_MODE']),
  maintenanceUntil: parseMaintenanceUntil(source['SITE_MAINTENANCE_UNTIL']),
})
