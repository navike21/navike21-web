import { NewPasswordForm } from '@modules/auth'
import { AccessHeader, Alert } from '@shared/ui'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Aceptar invitación' }

type InvitationPageProps = {
  readonly searchParams: Promise<{ token?: string }>
}

export default async function InvitationPage({
  searchParams,
}: InvitationPageProps) {
  const { token } = await searchParams

  return (
    <>
      <AccessHeader
        eyebrow="Invitación"
        title="Bienvenido al gestor"
        description="Crea tu contraseña para entrar a editar la web de navike21."
      />
      {token ? (
        <NewPasswordForm
          token={token}
          purpose="invitation"
          submitLabel="Crear cuenta"
        />
      ) : (
        <Alert tone="error">
          Este enlace no está completo. Pide a un administrador que te reenvíe
          la invitación.
        </Alert>
      )}
    </>
  )
}
