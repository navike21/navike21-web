import { NewPasswordForm } from '@modules/auth'
import { AccessHeader, Alert } from '@shared/ui'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Nueva contraseña' }

type NewPasswordPageProps = {
  readonly searchParams: Promise<{ token?: string }>
}

export default async function NewPasswordPage({
  searchParams,
}: NewPasswordPageProps) {
  const { token } = await searchParams

  return (
    <>
      <AccessHeader
        eyebrow="Recuperar acceso"
        title="Crea una nueva contraseña"
        description="Al guardarla se cierran tus sesiones abiertas en otros equipos."
      />
      {token ? (
        <NewPasswordForm
          token={token}
          purpose="password_reset"
          submitLabel="Guardar contraseña"
        />
      ) : (
        <Alert tone="error">
          Este enlace no está completo. Pide uno nuevo desde “Olvidé mi
          contraseña”.
        </Alert>
      )}
    </>
  )
}
