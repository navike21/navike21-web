'use server'

import { requireUser } from '@modules/auth'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'
import { after } from 'next/server'

import { disconnect } from '../application/connectionUseCases'
import {
  cancelVideo,
  retryVideo,
  scheduleVideo,
  uploadVideo,
  type ScheduleError,
  type VideoActionError,
} from '../application/videoUseCases'
import {
  getConnectionDeps,
  getVideoDeps,
  isYouTubeConfigured,
  YOUTUBE_ADMIN_PATH,
} from '../composition'
import { parseTags } from '../domain/scheduledVideo'
import { fromLimaInput, problemMessages } from './youtubeLabels'
import { scheduleVideoSchema, videoIdSchema } from './youtubeSchemas'

const NOT_CONFIGURED: FormState = {
  status: 'error',
  message: 'YouTube no está configurado en este entorno.',
}

const SCHEDULE_MESSAGES: Record<
  Exclude<ScheduleError['code'], 'INVALID'>,
  string
> = {
  NOT_CONNECTED: 'Conecta el canal de YouTube antes de programar.',
  FILE_NOT_FOUND: 'No encontramos el video subido. Súbelo otra vez.',
}

const ACTION_MESSAGES: Record<VideoActionError['code'], string> = {
  NOT_FOUND: 'Ese video ya no está en la lista.',
  NOT_ALLOWED: 'Ese video ya no se puede cambiar desde aquí.',
}

const field = (formData: FormData, name: string) => formData.get(name)

const readForm = (formData: FormData) =>
  scheduleVideoSchema.safeParse({
    title: field(formData, 'title') ?? '',
    description: field(formData, 'description') ?? '',
    tags: field(formData, 'tags') ?? '',
    categoryId: field(formData, 'categoryId'),
    madeForKids: field(formData, 'madeForKids'),
    containsSyntheticMedia: field(formData, 'containsSyntheticMedia'),
    publishAt: field(formData, 'publishAt'),
    fileUrl: field(formData, 'fileUrl'),
    filePathname: field(formData, 'filePathname'),
    filename: field(formData, 'filename'),
    contentType: field(formData, 'contentType'),
    sizeBytes: field(formData, 'sizeBytes'),
  })

/** Uploads after the answer is sent, so the form does not wait for YouTube. */
const uploadSoon = (id: string): void => {
  after(async () => {
    await uploadVideo(getVideoDeps(), id)
    revalidatePath(YOUTUBE_ADMIN_PATH)
  })
}

export const scheduleVideoAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const user = await requireUser()
  if (!isYouTubeConfigured()) return NOT_CONFIGURED
  const parsed = readForm(formData)
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Revisa el formulario: falta el video o la fecha.',
    }
  }
  const form = parsed.data
  const result = await scheduleVideo(getVideoDeps(), user, {
    details: {
      title: form.title.trim(),
      description: form.description.trim(),
      tags: parseTags(form.tags),
      categoryId: form.categoryId,
      madeForKids: form.madeForKids,
      containsSyntheticMedia: form.containsSyntheticMedia,
      publishAt: fromLimaInput(form.publishAt),
    },
    file: {
      url: form.fileUrl,
      pathname: form.filePathname,
      filename: form.filename,
      contentType: form.contentType,
      sizeBytes: form.sizeBytes,
    },
  })
  if (!result.ok) {
    return result.error.code === 'INVALID'
      ? {
          status: 'error',
          message: 'Revisa los campos marcados.',
          fieldErrors: problemMessages(result.error.problems),
        }
      : { status: 'error', message: SCHEDULE_MESSAGES[result.error.code] }
  }
  uploadSoon(result.value.id)
  revalidatePath(YOUTUBE_ADMIN_PATH)
  return {
    status: 'success',
    message: 'Video programado. Lo subo a YouTube ahora mismo.',
  }
}

const readId = (formData: FormData): string | null => {
  const parsed = videoIdSchema.safeParse(formData.get('id'))
  return parsed.success ? parsed.data : null
}

export const cancelVideoAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  if (!isYouTubeConfigured()) return NOT_CONFIGURED
  const id = readId(formData)
  if (!id) return { status: 'error', message: ACTION_MESSAGES.NOT_FOUND }
  const result = await cancelVideo(getVideoDeps(), id)
  if (!result.ok) {
    return { status: 'error', message: ACTION_MESSAGES[result.error.code] }
  }
  revalidatePath(YOUTUBE_ADMIN_PATH)
  return { status: 'success', message: 'Programación cancelada.' }
}

export const retryVideoAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  await requireUser()
  if (!isYouTubeConfigured()) return NOT_CONFIGURED
  const id = readId(formData)
  if (!id) return { status: 'error', message: ACTION_MESSAGES.NOT_FOUND }
  const result = await retryVideo(getVideoDeps(), id)
  if (!result.ok) {
    return { status: 'error', message: ACTION_MESSAGES[result.error.code] }
  }
  uploadSoon(id)
  revalidatePath(YOUTUBE_ADMIN_PATH)
  return { status: 'success', message: 'Reintentando la subida.' }
}

export const disconnectAction = async (
  _previous: FormState,
  _formData: FormData,
): Promise<FormState> => {
  const user = await requireUser()
  if (!isYouTubeConfigured()) return NOT_CONFIGURED
  const result = await disconnect(getConnectionDeps(), user)
  if (!result.ok) {
    return {
      status: 'error',
      message: 'Solo una persona administradora desconecta el canal.',
    }
  }
  revalidatePath(YOUTUBE_ADMIN_PATH)
  return {
    status: 'success',
    message:
      'Canal desconectado. Los videos por subir esperan a que lo conectes.',
  }
}
