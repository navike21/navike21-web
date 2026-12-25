import type { SiteMode } from './siteMode'

/** Friday, January 1, 2027 at midnight in Lima (UTC-5): the full site opens. */
export const LAUNCH_AT = new Date('2027-01-01T05:00:00Z')

/**
 * From the launch on, En construcción opens the site by itself, whatever the
 * gestor or SITE_MODE says. Maintenance still works after the launch.
 */
export const modeAtLaunch = (
  mode: SiteMode,
  now: Date,
  launchAt: Date = LAUNCH_AT,
): SiteMode =>
  mode === 'coming_soon' && now.getTime() >= launchAt.getTime() ? 'live' : mode

export const hasLaunched = (now: Date, launchAt: Date = LAUNCH_AT): boolean =>
  now.getTime() >= launchAt.getTime()
