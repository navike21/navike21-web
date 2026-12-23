import { AccessHeader, Alert } from '@shared/ui'

import type { PasswordTokenPurpose } from '../domain/authPolicy'
import { NewPasswordForm } from './NewPasswordForm'

const SCREENS: Record<
  PasswordTokenPurpose,
  {
    readonly eyebrow: string
    readonly title: string
    readonly description: string
    readonly submitLabel: string
    readonly missingToken: string
  }
> = {
  password_reset: {
    eyebrow: 'Recuperar acceso',
    title: 'Crea una nueva contraseña',
    description:
      'Al guardarla se cierran tus sesiones abiertas en otros equipos.',
    submitLabel: 'Guardar contraseña',
    missingToken:
      'Este enlace no está completo. Pide uno nuevo desde “Olvidé mi contraseña”.',
  },
  invitation: {
    eyebrow: 'Invitación',
    title: 'Bienvenido al gestor',
    description: 'Crea tu contraseña para entrar a editar la web de navike21.',
    submitLabel: 'Crear cuenta',
    missingToken:
      'Este enlace no está completo. Pide a un administrador que te reenvíe la invitación.',
  },
}

type AccountTokenScreenProps = {
  readonly purpose: PasswordTokenPurpose
  readonly token: string | undefined
}

/** Shared screen for the password reset and invitation links. */
export const AccountTokenScreen = ({
  purpose,
  token,
}: AccountTokenScreenProps) => {
  const screen = SCREENS[purpose]
  return (
    <>
      <AccessHeader
        eyebrow={screen.eyebrow}
        title={screen.title}
        description={screen.description}
      />
      {token ? (
        <NewPasswordForm
          token={token}
          purpose={purpose}
          submitLabel={screen.submitLabel}
        />
      ) : (
        <Alert tone="error">{screen.missingToken}</Alert>
      )}
    </>
  )
}
