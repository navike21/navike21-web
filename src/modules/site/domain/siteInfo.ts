/** Contact details shown on every public page (from the Figma web design). */
export const SITE_CONTACT = {
  whatsappLabel: '+51 991 400 860',
  whatsappNumber: '51991400860',
  email: 'contacto@navike21.com',
  city: 'Lima, Perú',
} as const

export const COMPANY = {
  legalName: 'navike21 E.I.R.L.',
  origin: 'Nacimos en Chiclayo, crecimos en Lima.',
} as const

export const SERVICE_NAMES = [
  'Web y e-commerce',
  'Software y apps',
  'Diseño UX/UI y marca',
  'Marketing digital y SEO',
] as const

export const whatsappUrl = (number: string): string => `https://wa.me/${number}`

export const mailtoUrl = (email: string): string => `mailto:${email}`
