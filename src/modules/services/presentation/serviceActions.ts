'use server'

import { requireUser } from '@modules/auth'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { saveService } from '../application/serviceUseCases'
import { getServiceDeps } from '../composition'
import type { ServiceError } from '../domain/serviceErrors'
import { serviceContentSchema, serviceKeySchema } from './serviceSchemas'

const MESSAGES: Record<ServiceError['code'], string> = {
  SERVICE_NOT_FOUND: 'Ese servicio ya no existe. Recarga la página.',
  SLUG_TAKEN: 'Otro servicio ya usa esa dirección web. Cámbiala.',
  MEDIA_NOT_FOUND:
    'La imagen ya no está en la biblioteca. Elige otra o quítala.',
  KEY_POINTS_COUNT: 'Escribe entre 3 y 6 puntos clave.',
}

const formSchema = z.object({
  key: serviceKeySchema,
  content: z.string().max(50_000),
})

const parseJson = (value: string): unknown => {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export const saveServiceAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const form = formSchema.safeParse(Object.fromEntries(formData))
  if (!form.success) {
    return { status: 'error', message: 'No pudimos leer el formulario.' }
  }
  const content = serviceContentSchema.safeParse(parseJson(form.data.content))
  if (!content.success) {
    return {
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: Object.fromEntries(
        content.error.issues.map((issue) => [
          String(issue.path[0] ?? ''),
          issue.message,
        ]),
      ),
    }
  }
  const result = await saveService(getServiceDeps(), {
    key: form.data.key,
    content: content.data,
  })
  revalidatePath('/admin/servicios')
  revalidatePath('/servicios', 'layout')
  if (!result.ok)
    return { status: 'error', message: MESSAGES[result.error.code] }
  return { status: 'success', message: 'Cambios guardados y publicados.' }
}
