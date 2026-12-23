import { err, ok, type Result } from '@shared/domain'

import type { ServiceError } from './serviceErrors'

/** The four fixed services. Same keys as the project categories. */
export const SERVICE_KEYS = ['web', 'apps', 'brand', 'marketing'] as const
export type ServiceKey = (typeof SERVICE_KEYS)[number]

export const CTA_TARGETS = ['contact', 'whatsapp'] as const
export type CtaTarget = (typeof CTA_TARGETS)[number]

export const SERVICE_LIMITS = {
  name: 60,
  slug: 60,
  summary: 140,
  keyPoint: 80,
  minKeyPoints: 3,
  maxKeyPoints: 6,
  intro: 400,
  includeTitle: 60,
  includeDescription: 160,
  maxIncludes: 6,
  ctaLabel: 40,
  seoTitle: 70,
  seoDescription: 160,
} as const

export type ServiceInclude = {
  readonly title: string
  readonly description: string
}

/** Everything an editor writes. Saving puts it on the site at once. */
export type ServiceContent = {
  readonly name: string
  readonly slug: string
  readonly summary: string
  readonly keyPoints: readonly string[]
  readonly intro: string
  readonly includes: readonly ServiceInclude[]
  readonly ctaLabel: string
  readonly ctaTarget: CtaTarget
  readonly imageMediaId: string | null
  readonly seoTitle: string
  readonly seoDescription: string
}

export type Service = ServiceContent & {
  readonly id: string
  readonly key: ServiceKey
  /** 1 to 4: the order on the site and the "01" in front of the name. */
  readonly position: number
  readonly updatedAt: Date
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const servicePath = (slug: string): `/servicios/${string}` =>
  `/servicios/${slug}`

export const serviceNumber = (position: number): string =>
  String(position).padStart(2, '0')

export const isServiceKey = (value: unknown): value is ServiceKey =>
  typeof value === 'string' && SERVICE_KEYS.some((key) => key === value)

export const contentOf = (service: Service): ServiceContent => ({
  name: service.name,
  slug: service.slug,
  summary: service.summary,
  keyPoints: service.keyPoints,
  intro: service.intro,
  includes: service.includes,
  ctaLabel: service.ctaLabel,
  ctaTarget: service.ctaTarget,
  imageMediaId: service.imageMediaId,
  seoTitle: service.seoTitle,
  seoDescription: service.seoDescription,
})

/** Blank key points and includes are dropped before saving. */
export const tidyContent = (content: ServiceContent): ServiceContent => ({
  ...content,
  name: content.name.trim(),
  summary: content.summary.trim(),
  keyPoints: content.keyPoints
    .map((point) => point.trim())
    .filter((point) => point !== ''),
  intro: content.intro.trim(),
  includes: content.includes
    .map((item) => ({
      title: item.title.trim(),
      description: item.description.trim(),
    }))
    .filter((item) => item.title !== ''),
  ctaLabel: content.ctaLabel.trim(),
  seoTitle: content.seoTitle.trim(),
  seoDescription: content.seoDescription.trim(),
})

export const checkService = (
  content: ServiceContent,
): Result<void, ServiceError> => {
  const points = content.keyPoints.length
  if (
    points < SERVICE_LIMITS.minKeyPoints ||
    points > SERVICE_LIMITS.maxKeyPoints
  ) {
    return err({ code: 'KEY_POINTS_COUNT' })
  }
  return ok(undefined)
}
