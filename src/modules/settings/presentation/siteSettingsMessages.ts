import {
  SETTINGS_FIELDS,
  SETTINGS_LIMITS,
  type SettingsField,
  type SettingsProblem,
  type SettingsProblems,
} from '../domain/siteSettings'

const LABELS: Readonly<Record<SettingsField, string>> = {
  whatsapp: 'WhatsApp',
  contactEmail: 'Correo de contacto',
  city: 'Ciudad',
  notifyEmail: 'Avisos de mensajes nuevos',
  'hours.weekdays': 'Lunes a viernes',
  'hours.saturday': 'Sábado',
  'hours.sunday': 'Domingo',
  'social.instagram': 'Instagram',
  'social.facebook': 'Facebook',
  'social.linkedin': 'LinkedIn',
  'social.tiktok': 'TikTok',
  'social.youtube': 'YouTube',
  seoTitle: 'Título base',
  seoDescription: 'Descripción base',
}

const LIMITS: Partial<Record<SettingsField, number>> = {
  city: SETTINGS_LIMITS.city,
  contactEmail: SETTINGS_LIMITS.email,
  notifyEmail: SETTINGS_LIMITS.email,
  seoTitle: SETTINGS_LIMITS.seoTitle,
  seoDescription: SETTINGS_LIMITS.seoDescription,
}

const MESSAGES: Readonly<
  Record<SettingsProblem, (label: string, field: SettingsField) => string>
> = {
  REQUIRED: (label) => `${label}: no puede quedar vacío.`,
  TOO_LONG: (label, field) =>
    `${label}: usa como máximo ${LIMITS[field] ?? SETTINGS_LIMITS.socialUrl} caracteres.`,
  INVALID_PHONE: () =>
    'Escribe el número con el código del país, como +51 991 400 860.',
  INVALID_EMAIL: () => 'Escribe un correo válido, como contacto@navike21.com.',
  INVALID_LINK: () => 'Pega el enlace completo del perfil, con https://',
  // The label of a social field is the network's name.
  WRONG_NETWORK: (label) => `Ese enlace no es de ${label}.`,
  HOURS_ORDER: () =>
    'La hora de cierre tiene que ser después de la de apertura.',
}

/** Field errors for the form, keyed as the form names its fields. */
export const problemMessages = (
  problems: SettingsProblems,
): Record<string, string> => {
  const messages: Record<string, string> = {}
  for (const field of SETTINGS_FIELDS) {
    const problem = problems[field]
    if (problem) messages[field] = MESSAGES[problem](LABELS[field], field)
  }
  return messages
}
