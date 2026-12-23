import type { SiteMode } from './siteMode'

/**
 * pass: serve the page. coming_soon: show the countdown at /.
 * maintenance: answer 503 with the maintenance page. home: redirect to /.
 */
export type SiteRoute = 'pass' | 'coming_soon' | 'maintenance' | 'home'

export const HOME_PATH = '/'
export const MAINTENANCE_PATH = '/mantenimiento'
/** The countdown, served at / through a rewrite while the site is not open. */
export const COMING_SOON_PATH = '/en-construccion'
const PRIVACY_PATH = '/politica-de-privacidad'
/** The content manager: hidden from Google and never measured by GA. */
export const ADMIN_PATH = '/admin'

/**
 * Served in every mode: the sales deck PDF, whose link goes to prospects,
 * and the icon phones save with the page.
 */
const ALWAYS_OPEN_PATHS = new Set(['/presentacion', '/apple-icon'])

/** Next names the share image route …/opengraph-image-<hash>, with no extension. */
const isShareImage = (pathname: string): boolean =>
  /(^|\/)opengraph-image(-[a-z0-9]+)?$/.test(pathname)

/** The status pages themselves are never visited by their own address. */
const STATUS_PATHS = new Set([COMING_SOON_PATH, MAINTENANCE_PATH])

const isInSection = (pathname: string, section: string): boolean =>
  pathname === section || pathname.startsWith(`${section}/`)

export const isAdminPath = (pathname: string | null): boolean =>
  pathname !== null && isInSection(pathname, ADMIN_PATH)

/**
 * While the site is not open, every public address leads to the countdown
 * except the privacy policy, which the waitlist form links to. Other pages
 * redirect to / with a temporary redirect, so Google never indexes copies of
 * the countdown under other addresses.
 */
const comingSoonRoute = (pathname: string): SiteRoute => {
  if (pathname === HOME_PATH) return 'coming_soon'
  return pathname === PRIVACY_PATH ? 'pass' : 'home'
}

/**
 * What the public site does with a path in each SITE_MODE. The admin never
 * comes here: it always works.
 */
export const siteRoute = (mode: SiteMode, pathname: string): SiteRoute => {
  if (ALWAYS_OPEN_PATHS.has(pathname) || isShareImage(pathname)) return 'pass'
  if (mode === 'maintenance') {
    return pathname === MAINTENANCE_PATH ? 'pass' : 'maintenance'
  }
  if (mode === 'coming_soon') return comingSoonRoute(pathname)
  return STATUS_PATHS.has(pathname) ? 'home' : 'pass'
}
