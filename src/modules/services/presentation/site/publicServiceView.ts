import type { Route } from 'next'

import {
  serviceNumber,
  servicePath,
  type Service,
  type ServiceInclude,
  type ServiceKey,
} from '../../domain/service'
import type { ServiceImage } from '../../domain/servicePorts'

type PublicImage = {
  readonly url: string
  readonly alt: string
  readonly width: number
  readonly height: number
}

export type PublicService = {
  readonly key: ServiceKey
  readonly number: string
  readonly href: Route<`/servicios/${string}`>
  readonly name: string
  readonly summary: string
  readonly keyPoints: readonly string[]
  readonly intro: string
  readonly includes: readonly ServiceInclude[]
  readonly ctaLabel: string
  readonly ctaTarget: Service['ctaTarget']
  readonly image: PublicImage | null
  readonly seoTitle: string | null
  readonly seoDescription: string
}

export const toPublicService = (
  service: Service,
  images: readonly ServiceImage[],
): PublicService => {
  const image = images.find((item) => item.id === service.imageMediaId)
  return {
    key: service.key,
    number: serviceNumber(service.position),
    href: servicePath(service.slug),
    name: service.name,
    summary: service.summary,
    keyPoints: service.keyPoints,
    intro: service.intro,
    includes: service.includes,
    ctaLabel: service.ctaLabel,
    ctaTarget: service.ctaTarget,
    image: image
      ? {
          url: image.url,
          alt: image.altText,
          width: image.width,
          height: image.height,
        }
      : null,
    seoTitle: service.seoTitle === '' ? null : service.seoTitle,
    seoDescription: service.seoDescription || service.summary,
  }
}

/** "Web y e-commerce" → ["Web y", "e-commerce"]: the last word gets the gradient. */
export const splitLastWord = (text: string): readonly [string, string] => {
  const index = text.lastIndexOf(' ')
  return index === -1
    ? ['', text]
    : [text.slice(0, index + 1), text.slice(index + 1)]
}
