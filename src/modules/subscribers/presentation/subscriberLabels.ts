import type { SubscriberSource } from '../domain/subscriber'

export const SUBSCRIBERS_PATH = '/admin/suscriptores'

export const SOURCE_LABELS: Record<SubscriberSource, string> = {
  coming_soon: 'En construcción',
}

const DATE_TIME = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'America/Lima',
})

/** "14 dic 2026, 8:02", in Lima time. */
export const formatConsentDate = (date: Date): string => {
  const part = (type: Intl.DateTimeFormatPartTypes): string =>
    DATE_TIME.formatToParts(date).find((item) => item.type === type)?.value ??
    ''
  const month = part('month').replace('.', '')
  return `${part('day')} ${month} ${part('year')}, ${Number(part('hour'))}:${part('minute')}`
}
