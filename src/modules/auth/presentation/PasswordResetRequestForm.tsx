'use client'

import {
  Alert,
  describedBy,
  Field,
  inputClassName,
  SubmitButton,
  IDLE_FORM_STATE,
} from '@shared/ui'
import { useActionState } from 'react'

import { requestPasswordResetAction } from './authActions'

export const PasswordResetRequestForm = () => {
  const [state, formAction] = useActionState(
    requestPasswordResetAction,
    IDLE_FORM_STATE,
  )
  const emailError = state.fieldErrors?.['email']

  if (state.status === 'success') {
    return <Alert tone="success">{state.message}</Alert>
  }

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      <Field id="email" label="Correo" error={emailError}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          aria-invalid={Boolean(emailError)}
          aria-describedby={describedBy('email', emailError)}
          className={inputClassName}
        />
      </Field>
      <SubmitButton pendingLabel="Enviando…" className="w-full">
        Enviar enlace
      </SubmitButton>
    </form>
  )
}
