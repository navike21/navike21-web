import { getCurrentSession, SignInForm } from '@modules/auth'
import { AccessHeader, Alert } from '@shared/ui'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

export const metadata: Metadata = { title: 'Iniciar sesión' }

type SignInPageProps = {
  readonly searchParams: Promise<{ next?: string; listo?: string }>
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  if (await getCurrentSession()) redirect('/admin')
  const { next, listo } = await searchParams

  return (
    <>
      <AccessHeader
        eyebrow="Gestor de contenido"
        title="Hola de nuevo"
        description="Entra con tu correo de navike21 para editar la web."
      />
      {listo ? (
        <div className="mb-6">
          <Alert tone="success">
            Tu contraseña quedó lista. Ya puedes entrar.
          </Alert>
        </div>
      ) : null}
      <SignInForm next={next} />
    </>
  )
}
