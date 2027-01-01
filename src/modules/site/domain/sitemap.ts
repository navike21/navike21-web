import { PRIVACY_POLICY_PATH } from './privacyPolicy'
import { SITE_ORIGIN } from './siteInfo'
import { SPOT } from './spot'

export type SitemapEntry = {
  readonly url: string
  readonly changeFrequency: 'weekly' | 'monthly' | 'yearly'
  readonly priority: number
}

/** Public pages that exist once the site is open, in the menu's order. */
const OPEN_SITE_PAGES = [
  '/servicios',
  '/como-trabajamos',
  '/proyectos',
  '/nosotros',
  '/contacto',
] as const

const entry = (
  path: string,
  changeFrequency: SitemapEntry['changeFrequency'],
  priority: number,
): SitemapEntry => ({
  url: new URL(path, SITE_ORIGIN).href,
  changeFrequency,
  priority,
})

/**
 * Pages Google may index. Before the launch only / (the countdown) and the
 * privacy policy; from the launch on, every public page, service, case and
 * blog entry.
 */
export const sitemapEntries = (
  launched: boolean,
  hrefs: {
    readonly services: readonly string[]
    readonly projects: readonly string[]
    /** The blog's index and its entries. */
    readonly blog: readonly string[]
  },
): readonly SitemapEntry[] => {
  const home = entry('/', 'weekly', 1)
  const privacy = entry(PRIVACY_POLICY_PATH, 'yearly', 0.3)
  if (!launched) return [home, privacy]
  return [
    home,
    ...OPEN_SITE_PAGES.map((path) => entry(path, 'monthly', 0.8)),
    ...hrefs.services.map((href) => entry(href, 'monthly', 0.7)),
    ...hrefs.projects.map((href) => entry(href, 'monthly', 0.6)),
    ...hrefs.blog.map((href) => entry(href, 'monthly', 0.6)),
    entry(SPOT.path, 'yearly', 0.5),
    privacy,
  ]
}
