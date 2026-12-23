'use server'

import { requireUser } from '@modules/auth'
import type { Result } from '@shared/domain'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import {
  CLIENTS_ADMIN_PATH,
  deleteClient,
  deleteTestimonial,
  reorderClients,
  reorderTestimonials,
  saveClient,
  saveTestimonial,
  setClientVisible,
} from '../application/clientUseCases'
import { getClientDeps } from '../composition'
import type { ClientError } from '../domain/clientErrors'
import {
  clientContentSchema,
  optionalIdSchema,
  orderSchema,
  testimonialContentSchema,
} from './clientSchemas'

const MESSAGES: Record<ClientError['code'], string> = {
  CLIENT_NOT_FOUND: 'Ese cliente ya no existe. Recarga la página.',
  TESTIMONIAL_NOT_FOUND: 'Ese testimonio ya no existe. Recarga la página.',
  MEDIA_NOT_FOUND: 'El logo ya no está en la biblioteca. Elige otro o quítalo.',
  EMPTY_QUOTE: 'Escribe el testimonio.',
  INVALID_ORDER: 'La lista cambió mientras la ordenabas. Recarga la página.',
}

/** The gestor screen and every public page, since the logos sit on Inicio. */
const refresh = () => {
  revalidatePath(CLIENTS_ADMIN_PATH)
  revalidatePath('/', 'layout')
}

const toState = (
  result: Result<void, ClientError>,
  success: string,
): FormState =>
  result.ok
    ? { status: 'success', message: success }
    : { status: 'error', message: MESSAGES[result.error.code] }

const fieldErrorsOf = (error: z.ZodError): FormState => ({
  status: 'error',
  message: 'Revisa los campos marcados.',
  fieldErrors: Object.fromEntries(
    error.issues.map((issue) => [String(issue.path[0] ?? ''), issue.message]),
  ),
})

const idSchema = z.object({ id: z.uuid() })

export const saveClientAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const values = Object.fromEntries(formData)
  const id = optionalIdSchema.safeParse(values['id'] ?? '')
  if (!id.success) return { status: 'error', message: 'Cliente inválido.' }
  const content = clientContentSchema.safeParse({
    name: values['name'] ?? '',
    siteUrl: values['siteUrl'] ?? '',
    logoMediaId: values['logoMediaId'] || null,
  })
  if (!content.success) return fieldErrorsOf(content.error)
  const result = await saveClient(getClientDeps(), {
    id: id.data,
    content: content.data,
  })
  refresh()
  return toState(result, id.data ? 'Cliente guardado.' : 'Cliente agregado.')
}

export const setClientVisibleAction = async (
  id: string,
  visible: boolean,
): Promise<FormState> => {
  await requireUser()
  const parsed = z.object({ id: z.uuid(), visible: z.boolean() }).safeParse({
    id,
    visible,
  })
  if (!parsed.success) return { status: 'error', message: 'Cliente inválido.' }
  const result = await setClientVisible(getClientDeps(), parsed.data)
  refresh()
  return toState(result, visible ? 'Visible en la web.' : 'Oculto en la web.')
}

export const reorderClientsAction = async (
  ids: readonly string[],
): Promise<FormState> => {
  await requireUser()
  const parsed = orderSchema.safeParse(ids)
  if (!parsed.success) return { status: 'error', message: 'Orden inválido.' }
  const result = await reorderClients(getClientDeps(), parsed.data)
  refresh()
  return toState(result, 'Orden guardado.')
}

export const deleteClientAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const parsed = idSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { status: 'error', message: 'Cliente inválido.' }
  const result = await deleteClient(getClientDeps(), parsed.data.id)
  refresh()
  return toState(result, 'Cliente eliminado.')
}

export const saveTestimonialAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const values = Object.fromEntries(formData)
  const id = optionalIdSchema.safeParse(values['id'] ?? '')
  if (!id.success) return { status: 'error', message: 'Testimonio inválido.' }
  const content = testimonialContentSchema.safeParse(values)
  if (!content.success) return fieldErrorsOf(content.error)
  const result = await saveTestimonial(getClientDeps(), {
    id: id.data,
    content: content.data,
  })
  refresh()
  return toState(
    result,
    id.data ? 'Testimonio guardado.' : 'Testimonio agregado.',
  )
}

export const reorderTestimonialsAction = async (
  ids: readonly string[],
): Promise<FormState> => {
  await requireUser()
  const parsed = orderSchema.safeParse(ids)
  if (!parsed.success) return { status: 'error', message: 'Orden inválido.' }
  const result = await reorderTestimonials(getClientDeps(), parsed.data)
  refresh()
  return toState(result, 'Orden guardado.')
}

export const deleteTestimonialAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const parsed = idSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { status: 'error', message: 'Testimonio inválido.' }
  }
  const result = await deleteTestimonial(getClientDeps(), parsed.data.id)
  refresh()
  return toState(result, 'Testimonio eliminado.')
}
