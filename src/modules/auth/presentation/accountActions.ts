'use server'

import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'

import {
  closeOwnSession,
  confirmEmailChange,
  updateProfile,
} from '../application/accountUseCases'
import { ADMIN_ROUTES, getAuthDeps } from '../composition'
import { errorState } from './authMessages'
import {
  emailTokenSchema,
  profileSchema,
  sessionTargetSchema,
  toFieldErrors,
} from './authSchemas'
import { readSessionToken, requireUser } from './currentSession'

export const saveProfileAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const user = await requireUser()
  const parsed = profileSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { status: 'error', fieldErrors: toFieldErrors(parsed.error) }
  }
  const result = await updateProfile(getAuthDeps(), {
    userId: user.id,
    ...parsed.data,
  })
  if (!result.ok) return errorState(result.error)

  revalidatePath('/admin', 'layout')
  const pending = result.value.pendingEmail
  return {
    status: 'success',
    message: pending
      ? `Guardamos tu perfil. Te enviamos un enlace a ${pending}: tu correo cambia cuando lo abras.`
      : 'Guardamos tu perfil.',
  }
}

export const closeSessionAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const user = await requireUser()
  const parsed = sessionTargetSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { status: 'error', message: 'Elige una sesión.' }

  const result = await closeOwnSession(getAuthDeps(), {
    userId: user.id,
    sessionId: parsed.data.sessionId,
    currentToken: await readSessionToken(),
  })
  if (!result.ok) return errorState(result.error)

  revalidatePath(ADMIN_ROUTES.account)
  return { status: 'success', message: 'Cerramos esa sesión.' }
}

export const confirmEmailChangeAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const parsed = emailTokenSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return errorState({ code: 'INVALID_TOKEN' })

  const result = await confirmEmailChange(getAuthDeps(), parsed.data.token)
  if (!result.ok) return errorState(result.error)
  return {
    status: 'success',
    message: `Listo. Desde ahora entras al gestor con ${result.value}.`,
  }
}
