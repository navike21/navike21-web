'use server'

import { requireUserManager } from '@modules/auth'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'

import {
  sendLaunchNotices,
  type LaunchNoticeError,
} from '../application/launchNoticeUseCases'
import { getLaunchNoticeDeps } from '../composition'
import { launchNoticeMessage } from './launchNoticeLabels'

const SUBSCRIBERS_PATH = '/admin/suscriptores'

const ERROR_MESSAGES: Record<LaunchNoticeError['code'], string> = {
  NOT_LAUNCHED:
    'El aviso se puede enviar desde el viernes 1 de enero a las 00:00 (hora de Lima).',
  NOTHING_TO_SEND: 'Todas las personas de la lista ya recibieron el aviso.',
}

/** Admin only: sends the launch email to the next batch of the waitlist. */
export const sendLaunchNoticeAction = async (
  _previous: FormState,
  _formData: FormData,
): Promise<FormState> => {
  await requireUserManager()
  const result = await sendLaunchNotices(getLaunchNoticeDeps())
  revalidatePath(SUBSCRIBERS_PATH)
  if (!result.ok) {
    return { status: 'error', message: ERROR_MESSAGES[result.error.code] }
  }
  const message = launchNoticeMessage(result.value)
  return result.value.sent === 0
    ? { status: 'error', message }
    : { status: 'success', message }
}
