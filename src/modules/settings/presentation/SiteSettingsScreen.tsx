import 'server-only'
import { requireUserManager } from '@modules/auth'
import { readSiteEnv } from '@shared/infrastructure/config'

import {
  listStatusChanges,
  loadSiteStatus,
} from '../application/settingsUseCases'
import { getSettingsDeps } from '../composition'
import { SiteStatusCard } from './SiteStatusCard'
import { limaLabel, MODE_LABELS, toLimaInput } from './siteStatusLabels'

/** /admin/ajustes: for now, the status of the public site. Admins only. */
export const SiteSettingsScreen = async () => {
  await requireUserManager()
  const deps = getSettingsDeps()
  const [saved, changes] = await Promise.all([
    loadSiteStatus(deps),
    listStatusChanges(deps),
  ])
  const fallback = readSiteEnv()
  const mode = saved?.mode ?? fallback.mode
  const source = saved
    ? `Guardado por ${saved.updatedBy ?? 'una cuenta eliminada'} el ${limaLabel(saved.updatedAt)}.`
    : 'Nadie lo ha guardado aún aquí: lo decide la variable SITE_MODE de Vercel.'

  return (
    <div className="flex flex-col gap-7">
      <header className="flex max-w-2xl flex-col gap-2">
        <p className="font-mono text-admin-label text-content-tertiary uppercase">
          Sistema
        </p>
        <h1 className="font-display text-admin-title font-light">Ajustes</h1>
        <p className="text-admin-body text-content-secondary">
          El estado de la web pública en este ambiente. Contacto, horario, redes
          y SEO por defecto llegan aquí más adelante.
        </p>
      </header>
      <div className="max-w-3xl">
        <SiteStatusCard
          mode={mode}
          maintenanceUntil={toLimaInput(
            saved ? saved.maintenanceUntil : fallback.maintenanceUntil,
          )}
          source={source}
          isProduction={process.env['VERCEL_ENV'] === 'production'}
          history={changes.map(
            (change) =>
              `${MODE_LABELS[change.mode]} · ${change.changedBy ?? 'Cuenta eliminada'} · ${limaLabel(change.changedAt)}`,
          )}
        />
      </div>
    </div>
  )
}
