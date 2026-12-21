/**
 * The site's public address. Sitemap, robots.txt and the JSON-LD always
 * point here, whatever environment builds them: Vercel's system variables
 * are not available when those files are prerendered.
 */
export const SITE_ORIGIN = new URL('https://navike21.com')

/** Contact details shown on every public page (from the Figma web design). */
export const SITE_CONTACT = {
  whatsappLabel: '+51 991 400 860',
  whatsappNumber: '51991400860',
  email: 'contacto@navike21.com',
  city: 'Lima, Perú',
} as const

export const COMPANY = {
  legalName: 'navike21 E.I.R.L.',
  /** Razón social as registered with SUNAT, for legal pages. */
  registeredName: 'NAVIKE21 E.I.R.L.',
  ruc: '20608133209',
  /** Domicilio fiscal, for legal pages. */
  address: 'Jr. Pomabamba 361, Breña, Lima, Perú',
  origin: 'Nacimos en Chiclayo, crecimos en Lima.',
  cities: 'Chiclayo y Lima, Perú',
  /** Year printed on the status pages, which run until the launch. */
  launchYear: 2027,
} as const

export type SocialLink = {
  readonly label: 'Instagram' | 'Facebook' | 'YouTube'
  readonly href: string
}

/** navike21 profiles; a network shows on the site once its address is here. */
export const SITE_SOCIAL: readonly SocialLink[] = []

export const SERVICE_NAMES = [
  'Web y e-commerce',
  'Software y apps',
  'Diseño UX/UI y marca',
  'Marketing digital y SEO',
] as const

export const whatsappUrl = (number: string): string => `https://wa.me/${number}`

export const mailtoUrl = (email: string): string => `mailto:${email}`
