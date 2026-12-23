'use client'

import {
  Alert,
  Avatar,
  cardClassName,
  describedBy,
  Field,
  IDLE_FORM_STATE,
  inputClassName,
} from '@shared/ui'
import { useActionState } from 'react'

import { NAME_MAX_LENGTH } from '../domain/authPolicy'
import { saveProfileAction } from './accountActions'

export const PROFILE_FORM_ID = 'my-profile'

type ProfileFormProps = {
  readonly name: string
  readonly email: string
  /** "Administrador desde el 14 dic 2026". */
  readonly since: string
  readonly pendingEmail: string | null
}

const emailHint = (pendingEmail: string | null): string =>
  pendingEmail
    ? `Esperamos que confirmes ${pendingEmail} desde el enlace que te enviamos. Hasta entonces entras con este correo.`
    : 'Para cambiarlo te enviaremos un enlace de confirmación al correo nuevo.'

export const ProfileForm = ({
  name,
  email,
  since,
  pendingEmail,
}: ProfileFormProps) => {
  const [state, formAction] = useActionState(saveProfileAction, IDLE_FORM_STATE)
  const nameError = state.fieldErrors?.['name']
  const emailError = state.fieldErrors?.['email']

  return (
    <form
      id={PROFILE_FORM_ID}
      action={formAction}
      className={cardClassName}
      noValidate
    >
      {state.message ? (
        <Alert tone={state.status === 'success' ? 'success' : 'error'}>
          {state.message}
        </Alert>
      ) : null}
      <div className="flex items-center gap-4">
        <Avatar name={name} size="lg" />
        <div className="flex flex-col gap-0.5">
          <p className="text-admin-body font-medium">{name}</p>
          <p className="text-admin-small text-content-tertiary">{since}</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field id="profile-name" label="Nombre" error={nameError}>
          <input
            id="profile-name"
            name="name"
            defaultValue={name}
            maxLength={NAME_MAX_LENGTH}
            autoComplete="name"
            required
            aria-invalid={Boolean(nameError)}
            aria-describedby={describedBy('profile-name', nameError)}
            className={inputClassName}
          />
        </Field>
        <Field
          id="profile-email"
          label="Correo"
          error={emailError}
          hint={emailHint(pendingEmail)}
        >
          <input
            id="profile-email"
            name="email"
            type="email"
            defaultValue={email}
            autoComplete="email"
            required
            aria-invalid={Boolean(emailError)}
            aria-describedby={
              describedBy('profile-email', emailError) ?? 'profile-email-hint'
            }
            className={inputClassName}
          />
        </Field>
      </div>
    </form>
  )
}
