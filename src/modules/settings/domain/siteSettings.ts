import { isEmail } from '@shared/domain'

export const SOCIAL_NETWORKS = [
  'instagram',
  'facebook',
  'linkedin',
  'tiktok',
  'youtube',
] as const

export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number]

export const SOCIAL_LABELS: Readonly<Record<SocialNetwork, string>> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  tiktok: 'TikTok',
  youtube: 'YouTube',
}

/** Hosts a profile link may point to, so a typo can't send visitors elsewhere. */
const SOCIAL_HOSTS: Readonly<Record<SocialNetwork, readonly string[]>> = {
  instagram: ['instagram.com'],
  facebook: ['facebook.com', 'fb.com'],
  linkedin: ['linkedin.com'],
  tiktok: ['tiktok.com'],
  youtube: ['youtube.com', 'youtu.be'],
}

/** One value per network, built without casts. */
const byNetwork = <T>(
  pick: (network: SocialNetwork) => T,
): Record<SocialNetwork, T> => ({
  instagram: pick('instagram'),
  facebook: pick('facebook'),
  linkedin: pick('linkedin'),
  tiktok: pick('tiktok'),
  youtube: pick('youtube'),
})

export const OPENING_DAYS = ['weekdays', 'saturday', 'sunday'] as const

export type OpeningDay = (typeof OPENING_DAYS)[number]

/** "09:00" to "18:00", in Lima time. */
export type DayHours = {
  readonly open: boolean
  readonly from: string
  readonly to: string
}

/** Everything the Ajustes form saves, except the share image. */
export type SiteSettingsContent = {
  /** As visitors read it: "+51 991 400 860". */
  readonly whatsapp: string
  readonly contactEmail: string
  readonly city: string
  /** Where new messages are announced; "" keeps the default inbox. */
  readonly notifyEmail: string
  readonly hoursVisible: boolean
  readonly hours: Readonly<Record<OpeningDay, DayHours>>
  /** "" hides the network on the site. */
  readonly social: Readonly<Record<SocialNetwork, string>>
  readonly seoTitle: string
  readonly seoDescription: string
}

export type SiteSettings = SiteSettingsContent & {
  readonly shareImageId: string | null
}

export const SETTINGS_LIMITS = {
  city: 60,
  email: 120,
  socialUrl: 200,
  seoTitle: 70,
  seoDescription: 160,
} as const

/** What the site shows while nobody has saved Ajustes in this environment. */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  whatsapp: '+51 991 400 860',
  contactEmail: 'contacto@navike21.com',
  city: 'Lima, Perú',
  notifyEmail: '',
  hoursVisible: false,
  hours: {
    weekdays: { open: true, from: '09:00', to: '18:00' },
    saturday: { open: true, from: '09:00', to: '13:00' },
    sunday: { open: false, from: '09:00', to: '13:00' },
  },
  social: {
    instagram: '',
    facebook: '',
    linkedin: '',
    tiktok: '',
    youtube: '',
  },
  seoTitle: 'navike21 · Software, web y apps a medida',
  seoDescription:
    'Empresa de software de Lima: desarrollamos webs, sistemas y apps a medida para pymes y emprendedores.',
  shareImageId: null,
}

export type SettingsField =
  | 'whatsapp'
  | 'contactEmail'
  | 'city'
  | 'notifyEmail'
  | `hours.${OpeningDay}`
  | `social.${SocialNetwork}`
  | 'seoTitle'
  | 'seoDescription'

export type SettingsProblem =
  | 'REQUIRED'
  | 'TOO_LONG'
  | 'INVALID_PHONE'
  | 'INVALID_EMAIL'
  | 'INVALID_LINK'
  | 'WRONG_NETWORK'
  | 'HOURS_ORDER'

export type SettingsProblems = Partial<Record<SettingsField, SettingsProblem>>

export const SETTINGS_FIELDS: readonly SettingsField[] = [
  'whatsapp',
  'contactEmail',
  'city',
  'notifyEmail',
  ...OPENING_DAYS.map((day): SettingsField => `hours.${day}`),
  ...SOCIAL_NETWORKS.map((network): SettingsField => `social.${network}`),
  'seoTitle',
  'seoDescription',
]

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

/** "+51 991 400 860" → "51991400860", for wa.me and tel: links. */
export const phoneDigits = (phone: string): string => phone.replace(/\D/g, '')

const tidyDay = (day: DayHours): DayHours => ({
  open: day.open,
  from: day.from.trim(),
  to: day.to.trim(),
})

export const tidySettings = (
  content: SiteSettingsContent,
): SiteSettingsContent => ({
  whatsapp: content.whatsapp.trim().replace(/\s+/g, ' '),
  contactEmail: content.contactEmail.trim().toLowerCase(),
  city: content.city.trim(),
  notifyEmail: content.notifyEmail.trim().toLowerCase(),
  hoursVisible: content.hoursVisible,
  hours: {
    weekdays: tidyDay(content.hours.weekdays),
    saturday: tidyDay(content.hours.saturday),
    sunday: tidyDay(content.hours.sunday),
  },
  social: byNetwork((network) => content.social[network].trim()),
  seoTitle: content.seoTitle.trim(),
  seoDescription: content.seoDescription.trim(),
})

const hostMatches = (host: string, allowed: readonly string[]): boolean =>
  allowed.some((domain) => host === domain || host.endsWith(`.${domain}`))

const socialProblem = (
  network: SocialNetwork,
  link: string,
): SettingsProblem | null => {
  if (link === '') return null
  if (link.length > SETTINGS_LIMITS.socialUrl) return 'TOO_LONG'
  let url: URL
  try {
    url = new URL(link)
  } catch {
    return 'INVALID_LINK'
  }
  if (url.protocol !== 'https:') return 'INVALID_LINK'
  return hostMatches(url.hostname.toLowerCase(), SOCIAL_HOSTS[network])
    ? null
    : 'WRONG_NETWORK'
}

const dayProblem = (day: DayHours): SettingsProblem | null => {
  if (!day.open) return null
  if (!TIME.test(day.from) || !TIME.test(day.to)) return 'HOURS_ORDER'
  return day.from < day.to ? null : 'HOURS_ORDER'
}

const textProblem = (value: string, limit: number): SettingsProblem | null => {
  if (value === '') return 'REQUIRED'
  return value.length > limit ? 'TOO_LONG' : null
}

const emailProblem = (
  value: string,
  required: boolean,
): SettingsProblem | null => {
  if (value === '') return required ? 'REQUIRED' : null
  if (value.length > SETTINGS_LIMITS.email) return 'TOO_LONG'
  return isEmail(value) ? null : 'INVALID_EMAIL'
}

const phoneProblem = (value: string): SettingsProblem | null => {
  if (value === '') return 'REQUIRED'
  const digits = phoneDigits(value)
  const shapeOk = /^\+?[\d\s()-]+$/.test(value)
  return shapeOk && digits.length >= 8 && digits.length <= 15
    ? null
    : 'INVALID_PHONE'
}

/** Field by field, what stops the settings from being saved. Empty when none. */
export const findSettingsProblems = (
  content: SiteSettingsContent,
): SettingsProblems => {
  const found: [SettingsField, SettingsProblem | null][] = [
    ['whatsapp', phoneProblem(content.whatsapp)],
    ['contactEmail', emailProblem(content.contactEmail, true)],
    ['city', textProblem(content.city, SETTINGS_LIMITS.city)],
    ['notifyEmail', emailProblem(content.notifyEmail, false)],
    ...OPENING_DAYS.map((day): [SettingsField, SettingsProblem | null] => [
      `hours.${day}`,
      dayProblem(content.hours[day]),
    ]),
    ...SOCIAL_NETWORKS.map(
      (network): [SettingsField, SettingsProblem | null] => [
        `social.${network}`,
        socialProblem(network, content.social[network]),
      ],
    ),
    ['seoTitle', textProblem(content.seoTitle, SETTINGS_LIMITS.seoTitle)],
    [
      'seoDescription',
      textProblem(content.seoDescription, SETTINGS_LIMITS.seoDescription),
    ],
  ]
  return Object.fromEntries(
    found.filter((entry): entry is [SettingsField, SettingsProblem] =>
      Boolean(entry[1]),
    ),
  )
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const stringOr = (value: unknown, fallback: string): string =>
  typeof value === 'string' ? value : fallback

const readDay = (raw: unknown, fallback: DayHours): DayHours => {
  if (!isRecord(raw)) return fallback
  return {
    open: typeof raw['open'] === 'boolean' ? raw['open'] : fallback.open,
    from: stringOr(raw['from'], fallback.from),
    to: stringOr(raw['to'], fallback.to),
  }
}

/**
 * The saved JSON, field by field, with the default for anything missing or
 * of the wrong type, so a new field never breaks settings saved before it.
 */
export const readSettingsContent = (raw: unknown): SiteSettingsContent => {
  const base = DEFAULT_SITE_SETTINGS
  const data = isRecord(raw) ? raw : {}
  const hours = isRecord(data['hours']) ? data['hours'] : {}
  const social = isRecord(data['social']) ? data['social'] : {}
  return {
    whatsapp: stringOr(data['whatsapp'], base.whatsapp),
    contactEmail: stringOr(data['contactEmail'], base.contactEmail),
    city: stringOr(data['city'], base.city),
    notifyEmail: stringOr(data['notifyEmail'], base.notifyEmail),
    hoursVisible:
      typeof data['hoursVisible'] === 'boolean'
        ? data['hoursVisible']
        : base.hoursVisible,
    hours: {
      weekdays: readDay(hours['weekdays'], base.hours.weekdays),
      saturday: readDay(hours['saturday'], base.hours.saturday),
      sunday: readDay(hours['sunday'], base.hours.sunday),
    },
    social: byNetwork((network) =>
      stringOr(social[network], base.social[network]),
    ),
    seoTitle: stringOr(data['seoTitle'], base.seoTitle),
    seoDescription: stringOr(data['seoDescription'], base.seoDescription),
  }
}

/** "09:00" → "9:00". */
export const shortTime = (time: string): string => time.replace(/^0(\d)/, '$1')

const DAY_LABELS: Readonly<Record<OpeningDay, string>> = {
  weekdays: 'Lunes a viernes',
  saturday: 'Sábado',
  sunday: 'Domingo',
}

export const openingDayLabel = (day: OpeningDay): string => DAY_LABELS[day]

/** ["Lunes a viernes, 9:00 a 18:00", "Sábado, 9:00 a 13:00"]; closed days left out. */
export const openingHoursLines = (
  hours: Readonly<Record<OpeningDay, DayHours>>,
): readonly string[] =>
  OPENING_DAYS.filter((day) => hours[day].open).map(
    (day) =>
      `${DAY_LABELS[day]}, ${shortTime(hours[day].from)} a ${shortTime(hours[day].to)}`,
  )
