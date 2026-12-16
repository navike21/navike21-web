import type { ProjectCategory, SectionKind } from '../domain/project'

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  web: 'Web',
  apps: 'Apps',
  brand: 'Marca',
  marketing: 'Marketing',
}

export const SECTION_LABELS: Record<SectionKind, string> = {
  challenge: 'Reto',
  solution: 'Solución',
  results: 'Cifras',
  quote: 'Cita',
}

const LIMA = 'America/Lima'
const time = new Intl.DateTimeFormat('es-PE', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: LIMA,
})
const day = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: LIMA,
})
const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: LIMA })

/** "Hoy, 9:12" for today, "2 dic 2026" otherwise, in Lima time. */
export const formatUpdatedAt = (date: Date, now: Date): string =>
  dayKey.format(date) === dayKey.format(now)
    ? `Hoy, ${time.format(date)}`
    : day.format(date)

export const formatPublishedDay = (date: Date): string => day.format(date)
