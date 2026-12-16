import type { UserRole, UserStatus } from '@modules/auth'
import type { StatusTone } from '@shared/ui'

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  editor: 'Editor',
}

export const STATUS_LABELS: Record<
  UserStatus,
  { label: string; tone: StatusTone }
> = {
  active: { label: 'Activo', tone: 'success' },
  invited: { label: 'Invitado', tone: 'warning' },
  inactive: { label: 'Inactivo', tone: 'neutral' },
}

const LIMA_TIME_ZONE = 'America/Lima'

export const formatLastSignIn = (date: Date | null): string =>
  date
    ? new Intl.DateTimeFormat('es-PE', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: LIMA_TIME_ZONE,
      }).format(date)
    : 'Nunca'
