import { ChangePasswordForm, requireUser } from '@modules/auth'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mi cuenta' }

export default async function MyAccountPage() {
  const user = await requireUser()

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-admin-label text-content-tertiary uppercase">
          Ajustes
        </p>
        <h1 className="font-display text-admin-title font-light">Mi cuenta</h1>
        <p className="text-admin-body text-content-secondary">
          {user.name} · {user.email}
        </p>
      </header>
      <section className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-panel p-6">
        <h2 className="font-display text-admin-section font-semibold">
          Contraseña
        </h2>
        <ChangePasswordForm />
      </section>
    </div>
  )
}
