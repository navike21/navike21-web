'use server'

import { canManageUsers, requireUser } from '@modules/auth'
import { readSenderIp } from '@shared/infrastructure/request'
import { isBotRequest } from '@shared/infrastructure/security'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import {
  deleteMessage,
  setMessageStatus,
  submitContactMessage,
} from '../application/contactUseCases'
import { getContactDeps, hashSenderIp } from '../composition'
import {
  contactFormSchema,
  deleteMessageSchema,
  MIN_FILL_MS,
  statusFormSchema,
} from './contactSchemas'
import { INBOX_PATH } from './messageSearchParams'

const firstName = (name: string): string => name.split(/\s+/)[0] ?? name

const fieldErrorsOf = (
  issues: readonly {
    readonly path: readonly PropertyKey[]
    readonly message: string
  }[],
): Record<string, string> =>
  Object.fromEntries(
    issues.toReversed().map((issue) => [String(issue.path[0]), issue.message]),
  )

/**
 * The honeypot filled, the form sent too fast, or BotID saw a bot. The
 * answer then looks like a success, so the bot learns nothing.
 */
const looksAutomated = async (
  website: string | undefined,
  startedAt: number,
): Promise<boolean> =>
  (website ?? '') !== '' ||
  Date.now() - startedAt < MIN_FILL_MS ||
  isBotRequest()

export const sendContactMessageAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const parsed = contactFormSchema.safeParse({
    ...Object.fromEntries(formData),
    // "¿Qué necesitas?" takes several answers.
    service: formData.getAll('service'),
  })
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: fieldErrorsOf(parsed.error.issues),
    }
  }
  const { website, startedAt, name, contact, service, body, page } = parsed.data
  const input = { name, contact, services: service, body, page }
  const thanks = `¡Gracias, ${firstName(input.name)}! Recibimos tu mensaje y te respondemos pronto.`
  if (await looksAutomated(website, startedAt)) {
    return { status: 'success', message: thanks }
  }

  const result = await submitContactMessage(getContactDeps(), {
    ...input,
    ipHash: hashSenderIp(await readSenderIp()),
  })
  if (!result.ok) {
    return {
      status: 'error',
      message:
        'Recibimos varios mensajes seguidos desde tu conexión. Inténtalo en una hora o escríbenos por WhatsApp.',
    }
  }
  revalidatePath(INBOX_PATH)
  return { status: 'success', message: thanks }
}

export const setMessageStatusAction = async (
  formData: FormData,
): Promise<void> => {
  await requireUser()
  const parsed = statusFormSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return
  await setMessageStatus(getContactDeps(), parsed.data)
  revalidatePath('/admin', 'layout')
}

/** Only an admin deletes; the message is gone for good. */
export const deleteMessageAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const user = await requireUser()
  if (!canManageUsers(user.role)) {
    return { status: 'error', message: 'Solo un admin puede borrar mensajes.' }
  }
  const parsed = deleteMessageSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { status: 'error', message: 'Mensaje inválido.' }
  const result = await deleteMessage(getContactDeps(), parsed.data.id)
  if (!result.ok) {
    return { status: 'error', message: 'Ese mensaje ya no existe.' }
  }
  revalidatePath('/admin', 'layout')
  return redirect(INBOX_PATH)
}
