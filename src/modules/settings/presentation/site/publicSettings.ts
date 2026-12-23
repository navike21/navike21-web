import 'server-only'
import { getMediaCatalog } from '@modules/media'
import { getDatabase } from '@shared/infrastructure/database'
import { connection } from 'next/server'
import { cache } from 'react'

import { loadSiteSettings } from '../../application/settingsUseCases'
import {
  DEFAULT_SITE_SETTINGS,
  openingHoursLines,
  phoneDigits,
  SOCIAL_LABELS,
  SOCIAL_NETWORKS,
  type SiteSettings,
  type SocialNetwork,
} from '../../domain/siteSettings'
import { createDrizzleSiteSettingsRepository } from '../../infrastructure/drizzleSiteSettingsRepository'

export type SocialProfile = {
  readonly network: SocialNetwork
  readonly label: string
  readonly href: string
}

export type ShareImage = {
  readonly url: string
  readonly width: number
  readonly height: number
  readonly alt: string
}

/** What every public page needs from Ajustes, ready to print. */
export type PublicSiteSettings = {
  readonly whatsappLabel: string
  /** Digits only, for wa.me and tel: links. */
  readonly whatsappNumber: string
  readonly email: string
  readonly city: string
  /** Empty while «Mostrar horario en la web» is off. */
  readonly hoursLines: readonly string[]
  readonly hours: SiteSettings['hours'] | null
  /** Only the networks that have a link, in the gestor's order. */
  readonly social: readonly SocialProfile[]
  readonly seoTitle: string
  readonly seoDescription: string
  readonly shareImage: ShareImage | null
  readonly notifyEmail: string
}

const toPublicSettings = (
  settings: SiteSettings,
  shareImage: ShareImage | null,
): PublicSiteSettings => ({
  whatsappLabel: settings.whatsapp,
  whatsappNumber: phoneDigits(settings.whatsapp),
  email: settings.contactEmail,
  city: settings.city,
  hoursLines: settings.hoursVisible ? openingHoursLines(settings.hours) : [],
  hours: settings.hoursVisible ? settings.hours : null,
  social: SOCIAL_NETWORKS.filter((network) => settings.social[network]).map(
    (network) => ({
      network,
      label: SOCIAL_LABELS[network],
      href: settings.social[network],
    }),
  ),
  seoTitle: settings.seoTitle,
  seoDescription: settings.seoDescription,
  shareImage,
  notifyEmail: settings.notifyEmail,
})

const findShareImage = async (
  id: string | null,
): Promise<ShareImage | null> => {
  if (!id) return null
  const [asset] = await getMediaCatalog().findByIds([id])
  return asset
    ? {
        url: asset.url,
        width: asset.width,
        height: asset.height,
        alt: asset.altText,
      }
    : null
}

/**
 * The saved Ajustes, or the defaults while nobody has saved them or the
 * database does not answer: the site never breaks over its settings.
 */
export const readSiteSettings = async (): Promise<PublicSiteSettings> => {
  try {
    const saved = await loadSiteSettings({
      settings: createDrizzleSiteSettingsRepository(getDatabase()),
    })
    const settings = saved?.settings ?? DEFAULT_SITE_SETTINGS
    return toPublicSettings(
      settings,
      await findShareImage(settings.shareImageId),
    )
  } catch {
    return toPublicSettings(DEFAULT_SITE_SETTINGS, null)
  }
}

/** Once per request, read on every request so a save shows at once. */
export const loadPublicSiteSettings = cache(
  async (): Promise<PublicSiteSettings> => {
    await connection()
    return readSiteSettings()
  },
)
