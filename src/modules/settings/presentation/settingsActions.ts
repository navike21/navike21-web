'use server'

import { requireUser } from '@modules/auth'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import {
  saveSiteSettings,
  saveSiteStatus,
  SETTINGS_ADMIN_PATH,
} from '../application/settingsUseCases'
import { getSettingsDeps } from '../composition'
import type { SettingsError } from '../domain/settingsErrors'
import { SITE_STATUS_MODES } from '../domain/siteStatus'
import { problemMessages } from './siteSettingsMessages'
import { siteSettingsSchema } from './siteSettingsSchemas'
import { fromLimaInput } from './siteStatusLabels'

const MESSAGES: Record<SettingsError['code'], string> = {
  FORBIDDEN: 'Solo una persona administradora cambia los ajustes del sitio.',
  UNTIL_IN_PAST:
    'La hora de regreso ya pasó. Pon una hora futura o déjala vacía.',
  INVALID: 'Revisa los campos marcados.',
  MEDIA_NOT_FOUND:
    'La imagen para compartir ya no está en la biblioteca. Elige otra o quítala.',
}

/** The gestor screen and every public page, which all show these settings. */
const refresh = () => {
  revalidatePath(SETTINGS_ADMIN_PATH)
  revalidatePath('/', 'layout')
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
  refresh()
  return {
    status: 'success',
    message: 'Estado guardado. La web cambia en menos de un minuto.',
  }
}

const parseSettings = (raw: FormDataEntryValue | null) => {
  try {
    return siteSettingsSchema.safeParse(
      JSON.parse(typeof raw === 'string' ? raw : ''),
    )
  } catch {
    return null
  }
}

/** Contact, hours, social links and default SEO, in one save. */
export const saveSiteSettingsAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const user = await requireUser()
  const parsed = parseSettings(formData.get('settings'))
  if (!parsed?.success) {
    return {
      status: 'error',
      message: 'No se pudo leer el formulario. Recarga la página.',
    }
  }
  const result = await saveSiteSettings(getSettingsDeps(), user, parsed.data)
  if (!result.ok) {
    return result.error.code === 'INVALID'
      ? {
          status: 'error',
          message: MESSAGES.INVALID,
          fieldErrors: problemMessages(result.error.problems),
        }
      : { status: 'error', message: MESSAGES[result.error.code] }
  }
  refresh()
  return {
    status: 'success',
    message: 'Ajustes guardados. Ya se ven en la web.',
  }
}
