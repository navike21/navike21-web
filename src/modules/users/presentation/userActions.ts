'use server'

import { requireUserManager, USER_ROLES } from '@modules/auth'
import { IDLE_FORM_STATE, type FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import {
  changeUserRole,
  deactivateUser,
  inviteUser,
  reactivateUser,
  resendInvitation,
} from '../application/userUseCases'
import { getUserDeps } from '../composition'
import type { UserError } from '../domain/userErrors'

const USERS_PATH = '/admin/usuarios'

const USER_ERROR_MESSAGES: Record<UserError['code'], string> = {
  FORBIDDEN: 'Solo un administrador puede gestionar usuarios.',
  USER_NOT_FOUND: 'No encontramos a esa persona. Recarga la página.',
  EMAIL_TAKEN: 'Ese correo ya tiene una cuenta en el gestor.',
  CANNOT_CHANGE_OWN_ROLE: 'No puedes cambiar tu propio rol.',
  CANNOT_DEACTIVATE_SELF: 'No puedes desactivar tu propia cuenta.',
  LAST_ADMIN: 'Siempre debe quedar al menos un administrador activo.',
  NOT_INVITED: 'Esa persona ya aceptó su invitación.',
  INVITATION_NOT_SENT:
    'La cuenta quedó creada, pero el correo no salió. Revisa el SMTP y reenvía la invitación.',
}

const errorState = (error: UserError): FormState => ({
  status: 'error',
  message: USER_ERROR_MESSAGES[error.code],
})

const inviteSchema = z.object({
  name: z.string().trim().min(2, { error: 'Escribe el nombre de la persona.' }),
  email: z.email({ error: 'Escribe un correo válido.' }),
  role: z.enum(USER_ROLES),
})

const targetSchema = z.object({ userId: z.uuid() })
const roleSchema = targetSchema.extend({ role: z.enum(USER_ROLES) })

export const inviteUserAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const actor = await requireUserManager()
  const parsed = inviteSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return {
      status: 'error',
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [
          String(issue.path[0]),
          issue.message,
        ]),
      ),
    }
  }
  const result = await inviteUser(getUserDeps(), { actor, ...parsed.data })
  revalidatePath(USERS_PATH)
  if (!result.ok) return errorState(result.error)
  return {
    status: 'success',
    message: `Enviamos la invitación a ${result.value.email}. Vence en 48 horas.`,
  }
}

type TargetUseCase = (
  deps: ReturnType<typeof getUserDeps>,
  input: {
    readonly actor: Awaited<ReturnType<typeof requireUserManager>>
    readonly userId: string
  },
) => ReturnType<typeof deactivateUser>

const runTargetAction = async (
  runUseCase: TargetUseCase,
  formData: FormData,
  successMessage: string,
): Promise<FormState> => {
  const actor = await requireUserManager()
  const parsed = targetSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return IDLE_FORM_STATE
  const result = await runUseCase(getUserDeps(), {
    actor,
    userId: parsed.data.userId,
  })
  revalidatePath(USERS_PATH)
  return result.ok
    ? { status: 'success', message: successMessage }
    : errorState(result.error)
}

export const deactivateUserAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> =>
  runTargetAction(
    deactivateUser,
    formData,
    'Desactivamos la cuenta y cerramos sus sesiones.',
  )

export const reactivateUserAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> =>
  runTargetAction(reactivateUser, formData, 'La cuenta vuelve a estar activa.')

export const resendInvitationAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> =>
  runTargetAction(
    async (deps, input) => {
      const result = await resendInvitation(deps, input)
      return result.ok ? { ok: true, value: undefined } : result
    },
    formData,
    'Enviamos de nuevo la invitación.',
  )

export const changeUserRoleAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const actor = await requireUserManager()
  const parsed = roleSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return IDLE_FORM_STATE
  const result = await changeUserRole(getUserDeps(), { actor, ...parsed.data })
  revalidatePath(USERS_PATH)
  return result.ok
    ? { status: 'success', message: 'Rol actualizado.' }
    : errorState(result.error)
}
