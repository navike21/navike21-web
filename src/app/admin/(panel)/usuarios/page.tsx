import { canManageUsers, requireUser } from '@modules/auth'
import { UsersScreen } from '@modules/users'
import { buttonStyles, EmptyState, LockIcon } from '@shared/ui'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Usuarios' }

const NoPermission = () => (
  <div className="flex flex-col gap-2">
    <p className="font-mono text-admin-label text-content-tertiary uppercase">
      Sistema
    </p>
    <h1 className="font-display text-admin-title font-light">Usuarios</h1>
    <EmptyState
      icon={<LockIcon width={32} height={32} />}
      title="Esta sección es solo para administradores"
      description="Tu cuenta es de editor. Si necesitas invitar o cambiar a alguien, pídeselo a una persona administradora del gestor."
      actions={
        <Link href="/admin" className={buttonStyles()}>
          Volver al resumen
        </Link>
      }
    />
  </div>
)

export default async function UsersPage() {
  const user = await requireUser()
  return canManageUsers(user.role) ? <UsersScreen /> : <NoPermission />
}
