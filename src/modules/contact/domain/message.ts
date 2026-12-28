import { isEmail } from '@shared/domain'

/** What the person needs, as picked in the form. */
export const SERVICE_INTERESTS = [
  'web',
  'software',
  'design',
  'marketing',
  'unsure',
] as const
export type ServiceInterest = (typeof SERVICE_INTERESTS)[number]

/**
 * What the person needs, as saved: in the order of the form, each once, and
 * "Aún no lo sé" only when nothing else is picked.
 */
export const normalizeInterests = (
  values: readonly string[],
): readonly ServiceInterest[] => {
  const picked = SERVICE_INTERESTS.filter((interest) =>
    values.includes(interest),
  )
  const known = picked.filter((interest) => interest !== 'unsure')
  return known.length > 0 ? known : picked
}

/** The answer each service page picks ahead of time, by service key. */
const INTEREST_BY_SERVICE_KEY: Readonly<Record<string, ServiceInterest>> = {
  web: 'web',
  apps: 'software',
  brand: 'design',
  marketing: 'marketing',
}

/** The form answer that matches a service of the site, if any. */
export const interestOfServiceKey = (
  key: string,
): ServiceInterest | undefined => INTEREST_BY_SERVICE_KEY[key]

export const MESSAGE_STATUSES = ['new', 'read', 'replied', 'archived'] as const
export type MessageStatus = (typeof MESSAGE_STATUSES)[number]

/** The privacy policy keeps a message at most this long after it arrives. */
const MESSAGE_RETENTION_YEARS = 2

/** Messages received before this moment have passed their retention. */
export const retentionCutoff = (now: Date): Date => {
  const cutoff = new Date(now)
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - MESSAGE_RETENTION_YEARS)
  return cutoff
}

export const MESSAGE_LIMITS = {
  name: 80,
  contact: 120,
  bodyMin: 10,
  body: 2000,
  page: 200,
  search: 100,
  /** Messages one connection may send in the rate window. */
  perWindow: 5,
} as const

/** How the person can be reached: the form takes one field for both. */
export type ContactPoint =
  | { readonly kind: 'email'; readonly email: string }
  | { readonly kind: 'phone'; readonly phone: string }

export type ContactMessage = {
  readonly id: string
  readonly name: string
  readonly email: string | null
  readonly phone: string | null
  /** What the person needs, at least one. */
  readonly services: readonly ServiceInterest[]
  readonly body: string
  /** Page the form was sent from, e.g. "/proyectos". */
  readonly page: string
  readonly status: MessageStatus
  readonly autoReplySent: boolean
  readonly privacyAcceptedAt: Date
  readonly createdAt: Date
  readonly updatedAt: Date
}

export type NewContactMessage = Omit<
  ContactMessage,
  'id' | 'status' | 'autoReplySent' | 'createdAt' | 'updatedAt'
> & { readonly ipHash: string; readonly createdAt: Date }

const PHONE_DIGITS = { min: 7, max: 15 } as const

/** Reads "maria@gmail.com" or "+51 987 654 321" into a contact point. */
export const parseContactPoint = (value: string): ContactPoint | null => {
  const trimmed = value.trim()
  if (trimmed.includes('@')) {
    return isEmail(trimmed)
      ? { kind: 'email', email: trimmed.toLowerCase() }
      : null
  }
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) return null
  const digits = trimmed.replaceAll(/\D/g, '')
  if (digits.length < PHONE_DIGITS.min || digits.length > PHONE_DIGITS.max) {
    return null
  }
  return {
    kind: 'phone',
    phone: trimmed.startsWith('+') ? `+${digits}` : digits,
  }
}

/** Digits for a wa.me link; a 9-digit Peruvian mobile gets the 51 code. */
export const whatsappNumberOf = (phone: string): string => {
  const digits = phone.replaceAll(/\D/g, '')
  return digits.length === 9 && digits.startsWith('9') ? `51${digits}` : digits
}

export const initialsOf = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

/** Names used in the admin and in the team's notice. */
const SERVICE_LABELS: Record<ServiceInterest, string> = {
  web: 'Web y e-commerce',
  software: 'Software y apps',
  design: 'Diseño UX/UI y marca',
  marketing: 'Marketing digital y SEO',
  unsure: 'Aún no lo sé',
}

/** "Web y e-commerce, Marketing digital y SEO", for the admin and the mails. */
export const servicesLabel = (services: readonly ServiceInterest[]): string =>
  services.map((service) => SERVICE_LABELS[service]).join(', ')
