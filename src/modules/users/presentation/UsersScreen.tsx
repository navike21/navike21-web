import 'server-only'
import { requireUserManager } from '@modules/auth'
import { Alert, Avatar, StatusChip } from '@shared/ui'

import { listUsers } from '../application/userUseCases'
import { getUserDeps } from '../composition'
import { InviteUserForm } from './InviteUserForm'
import { formatLastSignIn, STATUS_LABELS } from './userLabels'
import { UserRoleSelect, UserStatusAction } from './UserRowActions'

const headerClassName =
  'px-5 py-3 text-left font-mono text-admin-label font-medium text-content-tertiary uppercase'

export const UsersScreen = async () => {
  const actor = await requireUserManager()
  const result = await listUsers(getUserDeps(), { actor })
  const users = result.ok ? result.value : []
  const adminCount = users.filter((user) => user.role === 'admin').length

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-admin-label text-content-tertiary uppercase">
          Sistema
        </p>
        <h1 className="font-display text-admin-title font-light">Usuarios</h1>
        <p className="text-admin-body text-content-secondary">
          Quiénes pueden entrar al gestor y con qué rol. Las cuentas nuevas se
          crean por invitación.
        </p>
      </header>

      <InviteUserForm />

      <div className="overflow-x-auto rounded-card border border-line-subtle bg-surface-panel">
        <table className="w-full min-w-[760px] border-collapse">
          <thead className="bg-surface-field">
            <tr>
              <th scope="col" className={headerClassName}>
                Persona
              </th>
              <th scope="col" className={headerClassName}>
                Rol
              </th>
              <th scope="col" className={headerClassName}>
                Estado
              </th>
              <th scope="col" className={headerClassName}>
                Último acceso
              </th>
              <th scope="col" className={headerClassName}>
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const isCurrentUser = user.id === actor.id
              const status = STATUS_LABELS[user.status]
              return (
                <tr key={user.id} className="border-t border-line-subtle">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={user.name} />
                      <div>
                        <p className="text-admin-body font-medium">
                          {user.name}
                          {isCurrentUser ? (
                            <span className="ml-2 text-content-tertiary">
                              (tú)
                            </span>
                          ) : null}
                        </p>
                        <p className="text-admin-small text-content-secondary">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <UserRoleSelect user={user} isCurrentUser={isCurrentUser} />
                  </td>
                  <td className="px-5 py-4">
                    <StatusChip tone={status.tone} label={status.label} />
                  </td>
                  <td className="px-5 py-4 text-admin-body text-content-secondary">
                    {formatLastSignIn(user.lastSignInAt)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <UserStatusAction
                      key={user.status}
                      user={user}
                      isCurrentUser={isCurrentUser}
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="border-t border-line-subtle px-5 py-3 text-admin-small text-content-tertiary">
          {users.length} {users.length === 1 ? 'persona' : 'personas'} ·{' '}
          {adminCount} {adminCount === 1 ? 'administrador' : 'administradores'}
        </p>
      </div>

      <Alert>
        No puedes cambiar tu propio rol ni desactivarte: siempre debe quedar al
        menos un administrador activo. Desactivar cierra todas las sesiones de
        esa persona.
      </Alert>
    </div>
  )
}
