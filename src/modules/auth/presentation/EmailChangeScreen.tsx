'use client'

import { AccessHeader, Alert, IDLE_FORM_STATE, SubmitButton } from '@shared/ui'
import Link from 'next/link'
import { useActionState } from 'react'

import { confirmEmailChangeAction } from './accountActions'

/** /admin/confirmar-correo/[token]: a press, so mail scanners can't use the link. */
export const EmailChangeScreen = ({ token }: { readonly token: string }) => {
  const [state, formAction] = useActionState(
    confirmEmailChangeAction,
    IDLE_FORM_STATE,
  )
  const done = state.status === 'success'

  return (
    <div className="flex flex-col gap-6">
      <AccessHeader
        eyebrow="Mi cuenta"
        title="Confirma tu nuevo correo"
        description="Al confirmarlo, entras al gestor con este correo y el anterior deja de servir."
      />
      {state.message ? (
        <Alert tone={done ? 'success' : 'error'}>{state.message}</Alert>
      ) : null}
      {done ? (
        <Link
          href="/admin"
          className="self-start text-admin-body font-semibold text-content-accent hover:underline"
        >
          Ir al gestor
        </Link>
      ) : (
        <form action={formAction}>
          <input type="hidden" name="token" value={token} />
          <SubmitButton pendingLabel="Confirmando…" className="self-start">
            Confirmar correo
          </SubmitButton>
        </form>
      )}
    </div>
  )
}
