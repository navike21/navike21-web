import 'server-only'
import { Button, PageTabs, SettingsSection } from '@shared/ui'

import {
  findPendingEmail,
  listOpenSessions,
} from '../application/accountUseCases'
import { getAuthDeps } from '../composition'
import { canManageUsers } from '../domain/user'
import { lastSeenLabel, ROLE_TITLES, shortDate } from './accountLabels'
import { ChangePasswordForm } from './ChangePasswordForm'
import { readSessionToken, requireUser } from './currentSession'
import { OpenSessionsCard } from './OpenSessionsCard'
import { PROFILE_FORM_ID, ProfileForm } from './ProfileForm'

const SETTINGS_TABS = [
  { href: '/admin/ajustes', label: 'Sitio' },
  { href: '/admin/mi-cuenta', label: 'Mi cuenta' },
] as const

/** /admin/mi-cuenta: the signed-in person's profile, password and sessions. */
export const AccountScreen = async () => {
  const user = await requireUser()
  const deps = getAuthDeps()
  const token = await readSessionToken()
  const [pendingEmail, sessions] = await Promise.all([
    findPendingEmail(deps, user.id),
    listOpenSessions(deps, user.id, token),
  ])
  const now = deps.clock()
  const isAdmin = canManageUsers(user.role)

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="font-mono text-admin-label text-content-tertiary uppercase">
            {isAdmin ? 'Sistema' : 'Ajustes'}
          </p>
          <h1 className="font-display text-admin-title font-light">
            {isAdmin ? 'Ajustes' : 'Mi cuenta'}
          </h1>
          <p className="text-admin-body text-content-secondary">
            Tu perfil, tu contraseña y los equipos donde tienes la sesión
            abierta.
          </p>
        </div>
        <Button type="submit" form={PROFILE_FORM_ID}>
          Guardar cambios
        </Button>
      </header>
      {isAdmin ? (
        <PageTabs
          label="Ajustes"
          tabs={SETTINGS_TABS}
          current="/admin/mi-cuenta"
        />
      ) : null}
      <SettingsSection
        title="Perfil"
        description="Tu nombre se ve en la actividad del Resumen."
      >
        <ProfileForm
          name={user.name}
          email={user.email}
          since={`${ROLE_TITLES[user.role]} desde el ${shortDate(user.createdAt)}`}
          pendingEmail={pendingEmail}
        />
      </SettingsSection>
      <SettingsSection
        title="Contraseña"
        description="Al cambiarla se cierran tus otras sesiones."
      >
        <ChangePasswordForm />
      </SettingsSection>
      <SettingsSection
        title="Sesiones abiertas"
        description="Vencen a los 30 días sin uso."
      >
        <OpenSessionsCard
          sessions={sessions.map((session) => ({
            id: session.id,
            device: session.device,
            detail: [session.city, lastSeenLabel(session.lastSeenAt, now)]
              .filter(Boolean)
              .join(' · '),
            current: session.current,
          }))}
        />
      </SettingsSection>
    </div>
  )
}
