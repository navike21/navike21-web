'use client'

import { Button } from '@shared/ui'
import Link from 'next/link'

import { saveConsent } from './consent'

/** Bottom notice that asks before Google Analytics loads. */
export const CookieNotice = () => (
  <section
    aria-label="Aviso de cookies"
    className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-180 flex-col gap-4 rounded-3xl border border-line-base bg-surface-panel/95 p-5 shadow-2xl backdrop-blur-md md:flex-row md:items-center md:gap-6 md:p-6"
  >
    <p className="text-note text-content-secondary md:flex-1">
      Usamos cookies de Google Analytics para saber cómo se usa navike21.com.
      Solo se activan si las aceptas.{' '}
      <Link
        href="/politica-de-privacidad#cookies"
        className="text-content-accent underline underline-offset-4"
      >
        Ver la política de privacidad
      </Link>
    </p>
    <div className="flex gap-3">
      <Button
        variant="secondary"
        size="sm"
        className="flex-1 md:flex-none"
        onClick={() => saveConsent('denied')}
      >
        Rechazar
      </Button>
      <Button
        size="sm"
        className="flex-1 md:flex-none"
        onClick={() => saveConsent('granted')}
      >
        Aceptar
      </Button>
    </div>
  </section>
)
