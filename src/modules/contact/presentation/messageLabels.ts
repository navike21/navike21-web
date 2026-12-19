import type { MessageStatus } from '../domain/message'

export const STATUS_LABELS: Record<MessageStatus, string> = {
  new: 'Nuevo',
  read: 'Leído',
  replied: 'Respondido',
  archived: 'Archivado',
}

const LIMA = 'America/Lima'
const time = new Intl.DateTimeFormat('es-PE', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: LIMA,
})
const weekday = new Intl.DateTimeFormat('es-PE', {
  weekday: 'short',
  timeZone: LIMA,
})
const day = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: LIMA,
})
const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: LIMA })
const DAY_MS = 86_400_000
const WEEK_DAYS = 7

const daysBetween = (date: Date, now: Date): number =>
  Math.round(
    (Date.parse(dayKey.format(now)) - Date.parse(dayKey.format(date))) / DAY_MS,
  )

const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1).replace(/\.$/, '')

/** "9:24" today, "Ayer", "Jue" this week, "2 dic 2026" before, in Lima time. */
export const formatListDate = (date: Date, now: Date): string => {
  const days = daysBetween(date, now)
  if (days <= 0) return time.format(date)
  if (days === 1) return 'Ayer'
  if (days < WEEK_DAYS) return capitalize(weekday.format(date))
  return day.format(date)
}

const dayLabel = (date: Date, now: Date): string => {
  const days = daysBetween(date, now)
  if (days <= 0) return 'Hoy'
  if (days === 1) return 'Ayer'
  return day.format(date)
}

/** "Hoy, 9:24", "Ayer, 18:02" or "2 dic 2026, 9:24". */
export const formatReceivedAt = (date: Date, now: Date): string => {
  return `${dayLabel(date, now)}, ${time.format(date)}`
}

/** Where the form was: "Formulario de Proyectos". */
export const formatSourcePage = (page: string): string => {
  if (page === '/' || page === '') return 'Formulario de Inicio'
  if (page === '/proyectos') return 'Formulario de Proyectos'
  if (page.startsWith('/proyectos/')) return 'Formulario de un caso'
  return `Formulario de ${page}`
}
