import { ErrorCodeScreen, SiteHeader } from '@modules/site'
import { ArrowRightIcon, buttonStyles } from '@shared/ui'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Página no encontrada' }

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <ErrorCodeScreen
          code="404"
          title="Esta página no existe."
          description="Puede que el enlace haya cambiado. Te ayudamos a encontrar lo que buscas."
          actions={
            <>
              <Link href="/" className={buttonStyles({ size: 'lg' })}>
                Volver al inicio
                <ArrowRightIcon width={20} height={20} />
              </Link>
              <Link
                href="/proyectos"
                className={`${buttonStyles({ variant: 'secondary', size: 'lg' })} bg-white/4`}
              >
                Ver proyectos
              </Link>
            </>
          }
        />
      </main>
    </>
  )
}
