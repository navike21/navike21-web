'use server'

import { canManageUsers, requireUser } from '@modules/auth'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { deleteSubscriber } from '../application/subscriberUseCases'
import { getSubscriberDeps } from '../composition'
import { SUBSCRIBERS_PATH } from './subscriberLabels'

const deleteSubscriberSchema = z.object({ id: z.uuid() })

/** Only an admin deletes; the email is gone for good. */
export const deleteSubscriberAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const user = await requireUser()
  if (!canManageUsers(user.role)) {
    return {
      status: 'error',
      message: 'Solo un admin puede borrar suscriptores.',
    }
  }
  const parsed = deleteSubscriberSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { status: 'error', message: 'Suscriptor inválido.' }
  }
  const result = await deleteSubscriber(getSubscriberDeps(), parsed.data.id)
  if (!result.ok) {
    return { status: 'error', message: 'Ese suscriptor ya no existe.' }
  }
  revalidatePath(SUBSCRIBERS_PATH)
  return { status: 'success', message: 'Suscriptor borrado.' }
}
