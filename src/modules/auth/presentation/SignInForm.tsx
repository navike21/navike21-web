'use client'

import {
  Alert,
  describedBy,
  Field,
  inputClassName,
  PasswordInput,
  SubmitButton,
  IDLE_FORM_STATE,
} from '@shared/ui'
import Link from 'next/link'
import { useActionState } from 'react'

import { signInAction } from './authActions'

type SignInFormProps = {
  readonly next?: string | undefined
}

export const SignInForm = ({ next }: SignInFormProps) => {
  const [state, formAction] = useActionState(signInAction, IDLE_FORM_STATE)
  const emailError = state.fieldErrors?.['email']
  const passwordError = state.fieldErrors?.['password']

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      {state.message ? <Alert tone="error">{state.message}</Alert> : null}
      {next ? <input type="hidden" name="next" value={next} /> : null}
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
      <Field id="password" label="Contraseña" error={passwordError}>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(passwordError)}
          aria-describedby={describedBy('password', passwordError)}
        />
      </Field>
      <Link
        href="/admin/recuperar-contrasena"
        className="self-end text-admin-body text-content-accent hover:underline"
      >
        Olvidé mi contraseña
      </Link>
      <SubmitButton pendingLabel="Entrando…" className="w-full">
        Entrar
      </SubmitButton>
    </form>
  )
}
