'use client'

import { ErrorCodeScreen } from '@modules/site/client'
import { ArrowRightIcon, buttonStyles, Logo } from '@shared/ui'
import Link from 'next/link'

type ErrorPageProps = {
  readonly error: Error & { readonly digest?: string }
  readonly reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-line-subtle bg-night-950/35 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-360 items-center px-6 md:h-22 md:px-12 xl:px-30">
          <Link href="/" aria-label="navike21, ir al inicio">
            <Logo height={28} />
          </Link>
        </div>
      </header>
      <main>
        <ErrorCodeScreen
          code="500"
          title="Algo salió mal de nuestro lado."
          description="No es tu culpa. Ya quedó registrado y lo estamos revisando. Prueba de nuevo en un momento."
          actions={
            <>
              <button
                type="button"
                onClick={reset}
                className={buttonStyles({ size: 'lg' })}
              >
                Intentar de nuevo
                <ArrowRightIcon width={20} height={20} />
              </button>
              <Link
                href="/"
                className={`${buttonStyles({ variant: 'secondary', size: 'lg' })} bg-white/4`}
              >
                Volver al inicio
              </Link>
            </>
          }
          footnote={
            error.digest ? `Código del error · ${error.digest}` : undefined
          }
        />
      </main>
    </>
  )
}
