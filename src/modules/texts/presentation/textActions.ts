'use server'

import { requireUser } from '@modules/auth'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { savePageTexts } from '../application/textUseCases'
import { getTextDeps } from '../composition'
import { TEXT_PAGES } from '../domain/pageTexts'

const formSchema = z.object({
  page: z.enum(TEXT_PAGES),
  texts: z.string().max(50_000),
})

const textsSchema = z.record(z.string().max(80), z.string().max(2_000))

const parseJson = (value: string): unknown => {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export const savePageTextsAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const form = formSchema.safeParse(Object.fromEntries(formData))
  const texts = form.success
    ? textsSchema.safeParse(parseJson(form.data.texts))
    : null
  if (!form.success || !texts?.success) {
    return { status: 'error', message: 'No pudimos leer el formulario.' }
  }
  const result = await savePageTexts(getTextDeps(), form.data.page, texts.data)
  if (!result.ok) {
    return {
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: result.error,
    }
  }
  revalidatePath('/admin/textos')
  revalidatePath('/', 'layout')
  return { status: 'success', message: 'Cambios guardados y publicados.' }
}
