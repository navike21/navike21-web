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

import { changePasswordAction } from './authActions'

const FIELDS = [
  {
    name: 'currentPassword',
    label: 'Contraseña actual',
    autoComplete: 'current-password',
  },
  {
    name: 'newPassword',
    label: 'Nueva contraseña',
    autoComplete: 'new-password',
  },
  {
    name: 'confirmation',
    label: 'Repite la nueva contraseña',
    autoComplete: 'new-password',
  },
] as const

export const ChangePasswordForm = () => {
  const [state, formAction] = useActionState(
    changePasswordAction,
    IDLE_FORM_STATE,
  )

  return (
    <form
      action={formAction}
      className="flex max-w-md flex-col gap-6"
      noValidate
    >
      {state.message ? (
        <Alert tone={state.status === 'success' ? 'success' : 'error'}>
          {state.message}
        </Alert>
      ) : null}
      {FIELDS.map((field) => {
        const error = state.fieldErrors?.[field.name]
        return (
          <Field
            key={field.name}
            id={field.name}
            label={field.label}
            error={error}
          >
            <PasswordInput
              id={field.name}
              name={field.name}
              autoComplete={field.autoComplete}
              required
              aria-invalid={Boolean(error)}
              aria-describedby={describedBy(field.name, error)}
            />
          </Field>
        )
      })}
      <SubmitButton pendingLabel="Guardando…" className="self-start">
        Cambiar contraseña
      </SubmitButton>
    </form>
  )
}
