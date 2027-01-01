import type { Route } from 'next'

/** Page width of the public site: 1200 px of content on a 1440 px screen. */
export const SITE_CONTAINER = 'mx-auto w-full max-w-360 px-6 md:px-12 xl:px-30'

export const CONTACT_ANCHOR = 'conversemos'

export type SiteLink =
  | {
      readonly label: string
      readonly kind: 'page'
      readonly href: Route
      /** Only in the phone menu and the footer, not in the header bar. */
      readonly menuOnly?: boolean
    }
  | {
      readonly label: string
      readonly kind: 'section'
      readonly href: `#${string}`
    }

/** The pages of the menu. Nosotros goes first (José Iván, 23 dic); Blog
 * joined on 1 ene 2027. */
export const SITE_LINKS: readonly SiteLink[] = [
  { label: 'Nosotros', kind: 'page', href: '/nosotros' },
  { label: 'Servicios', kind: 'page', href: '/servicios' },
  { label: 'Proyectos', kind: 'page', href: '/proyectos' },
  { label: 'Cómo trabajamos', kind: 'page', href: '/como-trabajamos' },
  { label: 'Blog', kind: 'page', href: '/blog' },
  { label: 'Contacto', kind: 'page', href: '/contacto', menuOnly: true },
]
