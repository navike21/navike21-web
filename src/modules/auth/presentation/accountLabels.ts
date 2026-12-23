import type { UserRole } from '../domain/user'

const LIMA_TIME_ZONE = 'America/Lima'

export const ROLE_TITLES: Record<UserRole, string> = {
  admin: 'Administrador',
  editor: 'Editor',
}

/** "14 dic 2026", in Lima's time zone. */
export const shortDate = (date: Date): string =>
  new Intl.DateTimeFormat('es-PE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: LIMA_TIME_ZONE,
  })
    .format(date)
    .replaceAll('.', '')

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const RECENT = 5 * MINUTE

const relative = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })

/** "ahora", "hace 20 minutos", "hace 3 días". */
export const lastSeenLabel = (date: Date, now: Date): string => {
  const elapsed = Math.max(0, now.getTime() - date.getTime())
  if (elapsed < RECENT) return 'ahora'
  if (elapsed < HOUR)
    return relative.format(-Math.round(elapsed / MINUTE), 'minute')
  if (elapsed < DAY) return relative.format(-Math.round(elapsed / HOUR), 'hour')
  return relative.format(-Math.round(elapsed / DAY), 'day')
}
