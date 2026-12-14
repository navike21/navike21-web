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

import { inviteUserAction } from './userActions'
import { ROLE_LABELS } from './userLabels'

export const InviteUserForm = () => {
  const [state, formAction] = useActionState(inviteUserAction, IDLE_FORM_STATE)
  const nameError = state.fieldErrors?.['name']
  const emailError = state.fieldErrors?.['email']

  return (
    <form
      action={formAction}
      className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-panel p-6"
      noValidate
    >
      <h2 className="font-display text-admin-section font-semibold">
        Invitar persona
      </h2>
      {state.message ? (
        <Alert tone={state.status === 'success' ? 'success' : 'error'}>
          {state.message}
        </Alert>
      ) : null}
      <div className="grid gap-5 md:grid-cols-[1fr_1fr_200px_auto] md:items-end">
        <Field id="invite-name" label="Nombre" error={nameError}>
          <input
            id="invite-name"
            name="name"
            autoComplete="off"
            aria-invalid={Boolean(nameError)}
            aria-describedby={describedBy('invite-name', nameError)}
            className={inputClassName}
          />
        </Field>
        <Field id="invite-email" label="Correo" error={emailError}>
          <input
            id="invite-email"
            name="email"
            type="email"
            autoComplete="off"
            aria-invalid={Boolean(emailError)}
            aria-describedby={describedBy('invite-email', emailError)}
            className={inputClassName}
          />
        </Field>
        <Field id="invite-role" label="Rol">
          <select
            id="invite-role"
            name="role"
            defaultValue="editor"
            className={inputClassName}
          >
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <SubmitButton pendingLabel="Enviando…">Enviar invitación</SubmitButton>
      </div>
    </form>
  )
}
