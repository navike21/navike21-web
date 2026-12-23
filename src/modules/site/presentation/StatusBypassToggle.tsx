import 'server-only'
import { getSiteMode } from '@modules/settings'
import {
  isStatusBypassAllowed,
  STATUS_BYPASS_COOKIE,
} from '@shared/infrastructure/config'
import { Switch } from '@shared/ui'
import { cookies } from 'next/headers'

import { setStatusBypassAction } from './statusBypassActions'

const MODE_NAMES = {
  coming_soon: 'En construcción',
  maintenance: 'Mantenimiento',
} as const

/**
 * Development and Vercel previews only: lets the team see the site behind its
 * status screen. Hidden in production and when the site is already open.
 */
export const StatusBypassToggle = async () => {
  if (!isStatusBypassAllowed()) return null
  const mode = await getSiteMode()
  if (mode === 'live') return null
  const hidden = (await cookies()).get(STATUS_BYPASS_COOKIE)?.value === '1'

  return (
    <form
      action={setStatusBypassAction}
      className="mb-3 flex items-center gap-3 rounded-field border border-dashed border-line-base px-3 py-2.5"
    >
      <input type="hidden" name="hide" value={String(!hidden)} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-admin-small text-content-primary">
          Ver la web sin pantalla de estado
        </span>
        <span className="text-admin-small text-content-tertiary">
          {hidden
            ? 'Activado en este navegador'
            : `Hoy muestra ${MODE_NAMES[mode]}`}
        </span>
      </span>
      <Switch
        type="submit"
        checked={hidden}
        aria-label="Ver la web sin pantalla de estado"
      />
    </form>
  )
}
