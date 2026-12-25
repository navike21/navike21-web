import type { SiteStatusMode } from '../domain/siteStatus'

export const MODE_LABELS: Record<SiteStatusMode, string> = {
  live: 'Normal',
  coming_soon: 'En construcción',
  maintenance: 'Mantenimiento',
}

export const MODE_DESCRIPTIONS: Record<SiteStatusMode, string> = {
  live: 'La web completa, abierta al público.',
  coming_soon:
    'La cuenta regresiva. Toda dirección lleva a ella, salvo la política de privacidad. El viernes 1 de enero a las 00:00 la web se abre sola.',
  maintenance:
    'La pantalla «Estamos trabajando» en toda la web, con la hora de regreso si la pones.',
}

/** Lima has no daylight saving time: always UTC-5. */
const LIMA_OFFSET = '-05:00'
const LIMA_OFFSET_MS = 5 * 60 * 60 * 1000

/** A Date as the value of a datetime-local input, in Lima time. */
export const toLimaInput = (date: Date | null): string =>
  date
    ? new Date(date.getTime() - LIMA_OFFSET_MS).toISOString().slice(0, 16)
    : ''

/** "2026-12-24T03:00", typed in Lima time, as a Date. */
export const fromLimaInput = (value: string): Date =>
  new Date(`${value}:00${LIMA_OFFSET}`)

const lima = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Lima',
})

/** "23 dic, 8:56 a. m.", in Lima time. */
export const limaLabel = (date: Date): string => lima.format(date)
