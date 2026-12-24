'use server'

import { requireUser } from '@modules/auth'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import {
  deleteMedia,
  registerUpload,
  replaceMediaFile,
  updateAltText,
} from '../application/mediaUseCases'
import { getMediaDeps } from '../composition'
import {
  ALT_TEXT_MAX_LENGTH,
  toMediaChoice,
  type MediaChoice,
} from '../domain/media'
import type { MediaError } from '../domain/mediaErrors'

const MEDIA_LIBRARY_PATH = '/admin/biblioteca'

const MEDIA_ERROR_MESSAGES: Record<MediaError['code'], string> = {
  MEDIA_NOT_FOUND: 'Esa imagen ya no existe. Recarga la página.',
  UNSUPPORTED_TYPE: 'Solo se aceptan imágenes JPG, PNG, WebP, AVIF o SVG.',
  UNSAFE_SVG:
    'Este SVG trae código o enlaces a otros archivos. Expórtalo otra vez como dibujo simple.',
  TOO_LARGE: 'La imagen pesa más de 8 MB. Reduce su tamaño y súbela otra vez.',
  UPLOAD_NOT_FOUND: 'No encontramos el archivo subido. Intenta de nuevo.',
  IN_USE: 'No se puede borrar mientras se use. Reemplázala primero.',
}

const errorMessage = (error: MediaError): string =>
  MEDIA_ERROR_MESSAGES[error.code]

export type UploadActionResult =
  | { readonly ok: true; readonly id: string }
  | { readonly ok: false; readonly message: string }

export type RegisterActionResult =
  | { readonly ok: true; readonly asset: MediaChoice }
  | { readonly ok: false; readonly message: string }

const uploadedFileSchema = z.object({
  url: z.url(),
  filename: z.string().min(1).max(255),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
})

const INVALID_UPLOAD = {
  ok: false,
  message: MEDIA_ERROR_MESSAGES.UPLOAD_NOT_FOUND,
} as const

export const registerUploadAction = async (
  input: z.input<typeof uploadedFileSchema>,
): Promise<RegisterActionResult> => {
  const user = await requireUser()
  const parsed = uploadedFileSchema.safeParse(input)
  if (!parsed.success) return INVALID_UPLOAD
  const result = await registerUpload(getMediaDeps(), {
    ...parsed.data,
    uploadedById: user.id,
  })
  revalidatePath(MEDIA_LIBRARY_PATH)
  return result.ok
    ? { ok: true, asset: toMediaChoice(result.value) }
    : { ok: false, message: errorMessage(result.error) }
}

const replaceSchema = uploadedFileSchema.extend({ id: z.uuid() })

export const replaceMediaAction = async (
  input: z.input<typeof replaceSchema>,
): Promise<UploadActionResult> => {
  await requireUser()
  const parsed = replaceSchema.safeParse(input)
  if (!parsed.success) return INVALID_UPLOAD
  const result = await replaceMediaFile(getMediaDeps(), parsed.data)
  revalidatePath('/', 'layout')
  return result.ok
    ? { ok: true, id: parsed.data.id }
    : { ok: false, message: errorMessage(result.error) }
}

const altTextSchema = z.object({
  id: z.uuid(),
  altText: z.string().max(ALT_TEXT_MAX_LENGTH, {
    error: `Usa como máximo ${ALT_TEXT_MAX_LENGTH} caracteres.`,
  }),
})

export const updateAltTextAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const parsed = altTextSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return {
      status: 'error',
      fieldErrors: { altText: parsed.error.issues[0]?.message ?? '' },
    }
  }
  const result = await updateAltText(getMediaDeps(), parsed.data)
  revalidatePath('/', 'layout')
  return result.ok
    ? { status: 'success', message: 'Texto alternativo guardado.' }
    : { status: 'error', message: errorMessage(result.error) }
}

const deleteSchema = z.object({ id: z.uuid() })

export const deleteMediaAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  const parsed = deleteSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { status: 'error', message: MEDIA_ERROR_MESSAGES.MEDIA_NOT_FOUND }
  }
  const result = await deleteMedia(getMediaDeps(), parsed.data.id)
  revalidatePath(MEDIA_LIBRARY_PATH)
  return result.ok
    ? { status: 'success', message: 'Imagen borrada.' }
    : { status: 'error', message: errorMessage(result.error) }
}
