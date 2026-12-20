'use server'

import { requireUser } from '@modules/auth'
import { readSenderIp } from '@shared/infrastructure/request'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'

import {
  setMessageStatus,
  submitContactMessage,
} from '../application/contactUseCases'
import { getContactDeps, hashSenderIp } from '../composition'
import {
  contactFormSchema,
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

/** Looks like a success to a bot, so it learns nothing. */
const looksAutomated = (website: string | undefined, startedAt: number) =>
  (website ?? '') !== '' || Date.now() - startedAt < MIN_FILL_MS

export const sendContactMessageAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const parsed = contactFormSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: fieldErrorsOf(parsed.error.issues),
    }
  }
  const { website, startedAt, name, contact, service, body, page } = parsed.data
  const input = { name, contact, service, body, page }
  const thanks = `¡Gracias, ${firstName(input.name)}! Recibimos tu mensaje y te respondemos pronto.`
  if (looksAutomated(website, startedAt)) {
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
