'use server'

import { requireUser } from '@modules/auth'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import {
  saveSiteStatus,
  SETTINGS_ADMIN_PATH,
} from '../application/settingsUseCases'
import { getSettingsDeps } from '../composition'
import type { SettingsError } from '../domain/settingsErrors'
import { SITE_STATUS_MODES } from '../domain/siteStatus'
import { fromLimaInput } from './siteStatusLabels'

const MESSAGES: Record<SettingsError['code'], string> = {
  FORBIDDEN: 'Solo una persona administradora cambia el estado del sitio.',
  UNTIL_IN_PAST:
    'La hora de regreso ya pasó. Pon una hora futura o déjala vacía.',
}

const formSchema = z.object({
  mode: z.enum(SITE_STATUS_MODES),
  maintenanceUntil: z.union([
    z.literal(''),
    z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/),
  ]),
})

export const saveSiteStatusAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const user = await requireUser()
  const parsed = formSchema.safeParse({
    mode: formData.get('mode'),
    maintenanceUntil: formData.get('maintenanceUntil') ?? '',
  })
  if (!parsed.success) {
    return { status: 'error', message: 'Elige un estado válido.' }
  }
  const { mode, maintenanceUntil } = parsed.data
  const result = await saveSiteStatus(getSettingsDeps(), user, {
    mode,
    maintenanceUntil: maintenanceUntil ? fromLimaInput(maintenanceUntil) : null,
  })
  if (!result.ok) {
    return { status: 'error', message: MESSAGES[result.error.code] }
  }
  revalidatePath(SETTINGS_ADMIN_PATH)
  revalidatePath('/', 'layout')
  return {
    status: 'success',
    message: 'Estado guardado. La web cambia en menos de un minuto.',
  }
}
