import type { SiteMode } from './siteMode'

export type SiteRoute = 'pass' | 'maintenance' | 'home'

export const HOME_PATH = '/'
export const MAINTENANCE_PATH = '/mantenimiento'
/** The content manager: hidden from Google and never measured by GA. */
export const ADMIN_PATH = '/admin'

/** Served in every mode: the sales deck PDF, whose link goes to prospects. */
const ALWAYS_OPEN_PATHS = new Set(['/presentacion'])

/**
 * Sections of the full site. While the coming soon page is up they send
 * visitors to it with a temporary redirect, so Google never indexes copies
 * of the home page under other addresses. Any other unknown path gets a 404.
 */
const LAUNCH_SECTIONS = [
  '/proyectos',
  '/servicios',
  '/nosotros',
  '/blog',
  MAINTENANCE_PATH,
]

const isInSection = (pathname: string, section: string): boolean =>
  pathname === section || pathname.startsWith(`${section}/`)

export const isAdminPath = (pathname: string | null): boolean =>
  pathname !== null && isInSection(pathname, ADMIN_PATH)

/**
 * What the public site does with a path in each SITE_MODE. The admin never
 * comes here: it always works.
 */
export const siteRoute = (mode: SiteMode, pathname: string): SiteRoute => {
  if (ALWAYS_OPEN_PATHS.has(pathname)) return 'pass'
  if (mode === 'maintenance') {
    return pathname === MAINTENANCE_PATH ? 'pass' : 'maintenance'
  }
  if (mode === 'coming_soon') {
    return LAUNCH_SECTIONS.some((section) => isInSection(pathname, section))
      ? 'home'
      : 'pass'
  }
  return 'pass'
}
