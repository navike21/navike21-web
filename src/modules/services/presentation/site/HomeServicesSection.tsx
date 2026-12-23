import 'server-only'
import { HighlightedText, HorizontalLane, SITE_CONTAINER } from '@modules/site'
import { ArrowRightIcon, Eyebrow } from '@shared/ui'
import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'

import type { ServiceKey } from '../../domain/service'
import design from './images/diseno-ux-ui-y-marca.jpg'
import marketing from './images/marketing-digital-y-seo.jpg'
import apps from './images/software-y-apps.jpg'
import web from './images/web-y-ecommerce.jpg'
import { loadPublicServices } from './publicServiceData'
import type { PublicService } from './publicServiceView'

/** The design's photo of each service, until one is chosen in the gestor. */
const FALLBACK_IMAGES: Readonly<Record<ServiceKey, StaticImageData>> = {
  web,
  apps,
  brand: design,
  marketing,
}

const LINK =
  'inline-flex items-center gap-2.5 rounded-control font-semibold text-cyan-300 transition-colors hover:text-content-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300'

const ServiceCard = ({ service }: { readonly service: PublicService }) => (
  <li className="w-[min(82vw,460px)] snap-start">
    <Link
      href={service.href}
      className="group flex h-full flex-col rounded-card border border-line-subtle bg-night-900 p-3 pb-8 transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
    >
      <span className="block overflow-hidden rounded-image">
        {service.image ? (
          <Image
            src={service.image.url}
            alt=""
            width={service.image.width}
            height={service.image.height}
            sizes="(min-width: 768px) 436px, 78vw"
            className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]"
          />
        ) : (
          <Image
            src={FALLBACK_IMAGES[service.key]}
            alt=""
            placeholder="blur"
            sizes="(min-width: 768px) 436px, 78vw"
            className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.04]"
          />
        )}
      </span>
      <span className="flex flex-1 flex-col gap-3.5 px-3 pt-7 md:px-5">
        <span className="font-mono text-label text-cyan-300">
          {service.number}
        </span>
        <span className="font-display text-[24px] leading-[1.25] font-semibold md:text-h3">
          {service.name}
        </span>
        <span className="flex-1 text-body text-content-secondary">
          {service.summary}
        </span>
        <span className={`${LINK} pt-2`}>
          Ver servicio
          <ArrowRightIcon width={20} height={20} />
        </span>
      </span>
    </Link>
  </li>
)

type HomeServicesSectionProps = {
  readonly number: string
  readonly title: string
}

/** Inicio · 03 Servicios: the four services as cards that travel sideways. */
export const HomeServicesSection = async ({
  number,
  title,
}: HomeServicesSectionProps) => {
  const services = await loadPublicServices()
  return (
    <section
      aria-labelledby="inicio-servicios"
      className="overflow-hidden pt-24 pb-24 md:pt-40 md:pb-35"
    >
      <div className={`${SITE_CONTAINER} flex flex-col gap-12 md:gap-18`}>
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div data-reveal="" className="flex flex-col gap-7">
            <Eyebrow>{`${number} — Servicios`}</Eyebrow>
            <h2
              id="inicio-servicios"
              className="max-w-265 font-display text-[40px] leading-[1.06] font-light tracking-[-1.5px] md:text-h1"
            >
              <HighlightedText text={title} phrases={['crecer']} />
            </h2>
          </div>
          <Link href="/servicios" className={`${LINK} shrink-0`}>
            Ver todos los servicios
            <ArrowRightIcon width={20} height={20} />
          </Link>
        </div>
        <HorizontalLane label="Servicios" count={services.length}>
          {services.map((service) => (
            <ServiceCard key={service.key} service={service} />
          ))}
        </HorizontalLane>
      </div>
    </section>
  )
}
