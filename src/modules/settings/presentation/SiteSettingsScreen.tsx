import 'server-only'
import { requireUserManager } from '@modules/auth'
import { getMediaCatalog } from '@modules/media'
import { readSiteEnv } from '@shared/infrastructure/config'
import { Button, PageTabs, SettingsSection } from '@shared/ui'

import {
  listStatusChanges,
  loadSiteSettings,
  loadSiteStatus,
} from '../application/settingsUseCases'
import { getSettingsDeps } from '../composition'
import { DEFAULT_SITE_SETTINGS } from '../domain/siteSettings'
import { SITE_SETTINGS_FORM_ID, SiteSettingsForm } from './SiteSettingsForm'
import { SiteStatusCard } from './SiteStatusCard'
import { limaLabel, MODE_LABELS, toLimaInput } from './siteStatusLabels'

const SETTINGS_TABS = [
  { href: '/admin/ajustes', label: 'Sitio' },
  { href: '/admin/mi-cuenta', label: 'Mi cuenta' },
] as const

/** /admin/ajustes: the site's status, contact, hours, social and SEO. Admins only. */
export const SiteSettingsScreen = async () => {
  await requireUserManager()
  const deps = getSettingsDeps()
  const [status, changes, saved, media] = await Promise.all([
    loadSiteStatus(deps),
    listStatusChanges(deps),
    loadSiteSettings(deps),
    getMediaCatalog().listAll(),
  ])
  const fallback = readSiteEnv()
  const source = status
    ? `Guardado por ${status.updatedBy ?? 'una cuenta eliminada'} el ${limaLabel(status.updatedAt)}.`
    : 'Nadie lo ha guardado aún aquí: lo decide la variable SITE_MODE de Vercel.'
  const savedNote = saved
    ? `Últimos cambios de ${saved.updatedBy ?? 'una cuenta eliminada'} el ${limaLabel(saved.updatedAt)}.`
    : 'Aún nadie los guardó en este ambiente: la web usa los datos de siempre.'

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="font-mono text-admin-label text-content-tertiary uppercase">
            Sistema
          </p>
          <h1 className="font-display text-admin-title font-light">Ajustes</h1>
          <p className="text-admin-body text-content-secondary">
            Datos que se repiten en toda la web: contacto, horario, redes y SEO
            por defecto. {savedNote}
          </p>
        </div>
        <Button type="submit" form={SITE_SETTINGS_FORM_ID}>
          Guardar cambios
        </Button>
      </header>
      <PageTabs label="Ajustes" tabs={SETTINGS_TABS} current="/admin/ajustes" />
      <SettingsSection
        title="Estado del sitio"
        description="Qué ve el público. Se guarda aparte, con su propio botón."
      >
        <SiteStatusCard
          mode={status?.mode ?? fallback.mode}
          maintenanceUntil={toLimaInput(
            status ? status.maintenanceUntil : fallback.maintenanceUntil,
          )}
          source={source}
          isProduction={process.env['VERCEL_ENV'] === 'production'}
          history={changes.map(
            (change) =>
              `${MODE_LABELS[change.mode]} · ${change.changedBy ?? 'Cuenta eliminada'} · ${limaLabel(change.changedAt)}`,
          )}
        />
      </SettingsSection>
      <SiteSettingsForm
        settings={saved?.settings ?? DEFAULT_SITE_SETTINGS}
        choices={media.map((asset) => ({
          id: asset.id,
          url: asset.url,
          filename: asset.filename,
          altText: asset.altText,
          width: asset.width,
          height: asset.height,
        }))}
      />
    </div>
  )
}
