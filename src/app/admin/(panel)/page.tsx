import { requireUser } from '@modules/auth'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Resumen' }

export default async function AdminHomePage() {
  const user = await requireUser()
  const firstName = user.name.split(' ')[0] ?? user.name

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-admin-label text-content-tertiary uppercase">
          Resumen
        </p>
        <h1 className="font-display text-admin-title font-light">
          Hola, {firstName}
        </h1>
      </header>
      <div className="max-w-xl rounded-card border border-line-subtle bg-surface-panel p-6">
        <p className="text-admin-body text-content-secondary">
          Los proyectos, los mensajes y el resto de módulos llegan en los
          siguientes bloques. Por ahora puedes gestionar usuarios y tu cuenta.
        </p>
      </div>
    </div>
  )
}
