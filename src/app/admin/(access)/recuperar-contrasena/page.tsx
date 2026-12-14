import { PasswordResetRequestForm } from '@modules/auth'
import { AccessHeader, ChevronLeftIcon } from '@shared/ui'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Recuperar contraseña' }

export default function PasswordResetRequestPage() {
  return (
    <>
      <Link
        href="/admin/iniciar-sesion"
        className="mb-6 inline-flex items-center gap-1.5 text-admin-body text-content-secondary hover:text-content-primary"
      >
        <ChevronLeftIcon width={16} height={16} />
        Volver a iniciar sesión
      </Link>
      <AccessHeader
        eyebrow="Recuperar acceso"
        title="¿Olvidaste tu contraseña?"
        description="Escribe tu correo y te enviaremos un enlace para crear una nueva. El enlace vence en 1 hora."
      />
      <PasswordResetRequestForm />
    </>
  )
}
