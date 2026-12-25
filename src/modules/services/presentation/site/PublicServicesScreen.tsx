import 'server-only'
import {
  HighlightedText,
  LightUpWords,
  ScrollScenes,
  SITE_CONTAINER,
} from '@modules/site'
import {
  ArrowLabel,
  buttonStyles,
  Eyebrow,
  Glow,
  SharedElement,
} from '@shared/ui'
import Link from 'next/link'

import { loadPublicServices } from './publicServiceData'
import type { PublicService } from './publicServiceView'
import { ServicePhoto } from './ServicePhoto'

const KeyPoints = ({ points }: { readonly points: readonly string[] }) => (
  <ul className="flex flex-col gap-3">
    {points.map((point) => (
      <li
        key={point}
        className="flex items-center gap-3 text-body text-content-secondary"
      >
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-cyan-300"
        />
        {point}
      </li>
    ))}
  </ul>
)

const ServiceRow = ({
  service,
  flip,
}: {
  readonly service: PublicService
  readonly flip: boolean
}) => (
  <article className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
    <SharedElement kind="service-photo" id={service.key}>
      <ServicePhoto
        service={service}
        reveal
        sizes="(min-width: 1440px) 560px, (min-width: 1024px) 45vw, 100vw"
        className={`aspect-[600/480] w-full rounded-card object-cover ${flip ? 'lg:order-2' : ''}`}
      />
    </SharedElement>
    <div data-reveal="" className="flex flex-col gap-6">
      <p className="font-mono text-label text-cyan-300">{service.number}</p>
      <h2 className="font-display text-h2 font-light md:text-h1">
        <LightUpWords>
          <HighlightedText text={service.name} phrases={[]} byWord />
        </LightUpWords>
      </h2>
      <p className="max-w-115 text-body-lg text-content-secondary">
        {service.summary}
      </p>
      <KeyPoints points={service.keyPoints} />
      <Link
        href={service.href}
        className={`${buttonStyles({ variant: 'secondary', size: 'md' })} mt-2 w-fit`}
      >
        <ArrowLabel size={16}>Ver servicio</ArrowLabel>
      </Link>
    </div>
  </article>
)

/** Public list at /servicios: the four services, as saved in the admin. */
export const PublicServicesScreen = async () => {
  const services = await loadPublicServices()

  return (
    <ScrollScenes>
      <section className="relative isolate overflow-x-clip pt-36 pb-16 md:pt-60 md:pb-25">
        <Glow color="violet" className="-top-60 -right-40 size-[900px]" />
        <Glow className="top-40 -left-80 size-[720px]" />
        <div
          data-hero-text=""
          className={`${SITE_CONTAINER} flex flex-col gap-8`}
        >
          <Eyebrow>Servicios</Eyebrow>
          <h1 className="max-w-5xl font-display text-h2 font-light md:text-h1 xl:text-title">
            Cuatro formas de hacer{' '}
            <span className="text-gradient-luminous">crecer</span> tu negocio.
          </h1>
          <p className="max-w-140 text-body-lg text-content-secondary">
            Elige por dónde empezar. Si no lo tienes claro, conversamos y te
            recomendamos.
          </p>
        </div>
      </section>
      <section aria-label="Servicios" className="pb-24 md:pb-40">
        <div className={`${SITE_CONTAINER} flex flex-col gap-24 md:gap-40`}>
          {services.map((service, index) => (
            <ServiceRow
              key={service.key}
              service={service}
              flip={index % 2 === 1}
            />
          ))}
        </div>
      </section>
    </ScrollScenes>
  )
}
