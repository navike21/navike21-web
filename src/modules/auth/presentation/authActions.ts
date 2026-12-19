'use server'

import {
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from '@shared/infrastructure/security'
import type { FormState } from '@shared/ui'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import {
  changePassword,
  completeAccountToken,
  requestPasswordReset,
  signIn,
  signOut,
} from '../application/authUseCases'
import { ADMIN_ROUTES, getAuthDeps, hashClientIp } from '../composition'
import type { AuthError } from '../domain/authErrors'
import {
  changePasswordSchema,
  newPasswordSchema,
  passwordResetRequestSchema,
  safeRedirectPath,
  signInSchema,
  toFieldErrors,
} from './authSchemas'
import { readClientIp, readSessionToken, requireUser } from './currentSession'

const AUTH_ERROR_MESSAGES: Record<AuthError['code'], string> = {
  INVALID_CREDENTIALS: 'El correo o la contraseña no coinciden.',
  TOO_MANY_ATTEMPTS:
    'Hubo demasiados intentos. Espera 15 minutos y vuelve a intentarlo.',
  WEAK_PASSWORD: 'Usa una contraseña de al menos 12 caracteres.',
  INVALID_TOKEN: 'El enlace venció o ya se usó. Pide uno nuevo para continuar.',
  WRONG_PASSWORD: 'Tu contraseña actual no coincide.',
}

const errorState = (error: AuthError): FormState => ({
  status: 'error',
  message: AUTH_ERROR_MESSAGES[error.code],
})

export const signInAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { status: 'error', fieldErrors: toFieldErrors(parsed.error) }
  }

  const result = await signIn(getAuthDeps(), {
    ...parsed.data,
    ipHash: hashClientIp(await readClientIp()),
  })
  if (!result.ok) return errorState(result.error)

  const cookieStore = await cookies()
  cookieStore.set(
    SESSION_COOKIE_NAME,
    result.value.token,
    sessionCookieOptions(result.value.expiresAt),
  )
  return redirect(safeRedirectPath(formData.get('next')))
}

export const signOutAction = async (): Promise<void> => {
  const token = await readSessionToken()
  if (token) {
    await signOut(getAuthDeps(), token)
  }
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
  redirect(ADMIN_ROUTES.signIn)
}

export const requestPasswordResetAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const parsed = passwordResetRequestSchema.safeParse(
    Object.fromEntries(formData),
  )
  if (!parsed.success) {
    return { status: 'error', fieldErrors: toFieldErrors(parsed.error) }
  }
  await requestPasswordReset(getAuthDeps(), parsed.data.email)
  return {
    status: 'success',
    message:
      'Si el correo tiene una cuenta activa, te llegará un enlace en unos minutos. Revisa también la carpeta de spam.',
  }
}

export const completeAccountTokenAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const parsed = newPasswordSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { status: 'error', fieldErrors: toFieldErrors(parsed.error) }
  }
  const result = await completeAccountToken(getAuthDeps(), parsed.data)
  if (!result.ok) return errorState(result.error)
  return redirect(`${ADMIN_ROUTES.signIn}?listo=1`)
}

export const changePasswordAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const user = await requireUser()
  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { status: 'error', fieldErrors: toFieldErrors(parsed.error) }
  }
  const result = await changePassword(getAuthDeps(), {
    userId: user.id,
    currentSessionToken: (await readSessionToken()) ?? '',
    currentPassword: parsed.data.currentPassword,
    newPassword: parsed.data.newPassword,
  })
  if (!result.ok) return errorState(result.error)
  return {
    status: 'success',
    message: 'Listo, cambiamos tu contraseña y cerramos tus otras sesiones.',
  }
}
