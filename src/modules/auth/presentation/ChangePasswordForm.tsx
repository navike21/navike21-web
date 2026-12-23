'use client'

import {
  Alert,
  cardClassName,
  describedBy,
  Field,
  IDLE_FORM_STATE,
  PasswordInput,
  SubmitButton,
} from '@shared/ui'
import { useActionState } from 'react'

import { PASSWORD_MIN_LENGTH } from '../domain/authPolicy'
import { changePasswordAction } from './authActions'

type PasswordFieldProps = {
  readonly name: string
  readonly label: string
  readonly autoComplete: string
  readonly placeholder?: string
  readonly error: string | undefined
}

const PasswordField = ({
  name,
  label,
  autoComplete,
  placeholder,
  error,
}: PasswordFieldProps) => (
  <Field id={name} label={label} error={error}>
    <PasswordInput
      id={name}
      name={name}
      autoComplete={autoComplete}
      placeholder={placeholder}
      required
      aria-invalid={Boolean(error)}
      aria-describedby={describedBy(name, error)}
    />
  </Field>
)

export const ChangePasswordForm = () => {
  const [state, formAction] = useActionState(
    changePasswordAction,
    IDLE_FORM_STATE,
  )
  const errorOf = (name: string) => state.fieldErrors?.[name]

  return (
    <form action={formAction} className={cardClassName} noValidate>
      {state.message ? (
        <Alert tone={state.status === 'success' ? 'success' : 'error'}>
          {state.message}
        </Alert>
      ) : null}
      <PasswordField
        name="currentPassword"
        label="Contraseña actual"
        autoComplete="current-password"
        error={errorOf('currentPassword')}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <PasswordField
          name="newPassword"
          label="Nueva contraseña"
          autoComplete="new-password"
          placeholder={`Al menos ${PASSWORD_MIN_LENGTH} caracteres`}
          error={errorOf('newPassword')}
        />
        <PasswordField
          name="confirmation"
          label="Confirmar"
          autoComplete="new-password"
          placeholder="Repite la contraseña"
          error={errorOf('confirmation')}
        />
      </div>
      <SubmitButton
        variant="secondary"
        pendingLabel="Guardando…"
        className="self-start"
      >
        Cambiar contraseña
      </SubmitButton>
    </form>
  )
}
