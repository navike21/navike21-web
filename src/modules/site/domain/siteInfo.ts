/**
 * The site's public address. Sitemap, robots.txt and the JSON-LD always
 * point here, whatever environment builds them: Vercel's system variables
 * are not available when those files are prerendered.
 */
export const SITE_ORIGIN = new URL('https://navike21.com')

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

export const SERVICE_NAMES = [
  'Web y e-commerce',
  'Software y apps',
  'Diseño UX/UI y marca',
  'Marketing digital y SEO',
] as const

export const whatsappUrl = (number: string): string => `https://wa.me/${number}`

export const mailtoUrl = (email: string): string => `mailto:${email}`
