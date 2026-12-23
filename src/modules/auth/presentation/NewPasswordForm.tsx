'use client'

import {
  Alert,
  describedBy,
  Field,
  PasswordInput,
  SubmitButton,
  IDLE_FORM_STATE,
} from '@shared/ui'
import { useActionState } from 'react'

import type { PasswordTokenPurpose } from '../domain/authPolicy'
import { completeAccountTokenAction } from './authActions'

type NewPasswordFormProps = {
  readonly token: string
  readonly purpose: PasswordTokenPurpose
  readonly submitLabel: string
}

export const NewPasswordForm = ({
  token,
  purpose,
  submitLabel,
}: NewPasswordFormProps) => {
  const [state, formAction] = useActionState(
    completeAccountTokenAction,
    IDLE_FORM_STATE,
  )
  const passwordError = state.fieldErrors?.['password']
  const confirmationError = state.fieldErrors?.['confirmation']

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      {state.message ? <Alert tone="error">{state.message}</Alert> : null}
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="purpose" value={purpose} />
      <Field
        id="password"
        label="Nueva contraseña"
        error={passwordError}
        hint="Usa al menos 12 caracteres. Una frase corta es fácil de recordar."
      >
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(passwordError)}
          aria-describedby={describedBy('password', passwordError)}
        />
      </Field>
      <Field
        id="confirmation"
        label="Repite la contraseña"
        error={confirmationError}
      >
        <PasswordInput
          id="confirmation"
          name="confirmation"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(confirmationError)}
          aria-describedby={describedBy('confirmation', confirmationError)}
        />
      </Field>
      <SubmitButton pendingLabel="Guardando…" className="w-full">
        {submitLabel}
      </SubmitButton>
    </form>
  )
}
