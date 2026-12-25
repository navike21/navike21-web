import 'server-only'
import { RelatedProjectSection } from '@modules/projects'
import { loadPublicSiteSettings } from '@modules/settings'
import {
  HighlightedText,
  LightUpWords,
  ScrollScenes,
  SITE_CONTAINER,
  SITE_OPEN_GRAPH,
} from '@modules/site'
import { Eyebrow, LandingLayer, SharedElement } from '@shared/ui'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { loadPublicService } from './publicServiceData'
import { splitLastWord, type PublicService } from './publicServiceView'
import { ServiceCta } from './ServiceCta'
import { SERVICE_PHOTOS, ServicePhoto } from './ServicePhoto'

/** The four steps of every project, as in the sales deck. */
const STEPS = [
  {
    title: 'Escuchamos',
    body: 'Entendemos tu negocio, tus clientes y lo que quieres lograr antes de proponer nada.',
  },
  {
    title: 'Diseñamos',
    body: 'Ves cómo se verá y funcionará antes de construir. Nada se construye sin que lo apruebes.',
  },
  {
    title: 'Construimos',
    body: 'Desarrollamos con avances semanales, en un enlace de prueba donde sigues el trabajo real.',
  },
  {
    title: 'Te acompañamos',
    body: 'Publicamos, medimos y seguimos contigo después de publicar.',
  },
] as const

const number = (index: number): string => String(index + 1).padStart(2, '0')

const Hero = ({
  service,
  whatsappNumber,
}: {
  readonly service: PublicService
  readonly whatsappNumber: string
}) => {
  const [lead, last] = splitLastWord(service.name)
  return (
    <section className="relative isolate flex min-h-[640px] items-end overflow-hidden pt-36 pb-16 md:min-h-[760px] md:pb-24">
      <SharedElement kind="service-photo" id={service.key}>
        <ServicePhoto
          service={service}
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover opacity-50"
        />
      </SharedElement>
      <LandingLayer part="veil">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <span className="absolute inset-0 bg-[linear-gradient(90deg,rgb(11_16_32/0.96),rgb(11_16_32/0.7)_45%,rgb(11_16_32/0.2))]" />
          <span className="absolute inset-x-0 bottom-0 h-65 bg-linear-to-t from-night-950 to-transparent" />
        </div>
      </LandingLayer>
      <LandingLayer part="text">
        <div
          data-hero-text=""
          className={`${SITE_CONTAINER} flex flex-col gap-7`}
        >
          <Eyebrow>{`Servicio ${service.number}`}</Eyebrow>
          <h1 className="max-w-5xl font-display text-h2 font-light md:text-h1 xl:text-hero">
            {lead}
            <span className="text-gradient-luminous">{last}</span>
          </h1>
          <p className="max-w-140 text-body-lg text-content-primary/74">
            {service.summary}
          </p>
          <ServiceCta
            label={service.ctaLabel}
            target={service.ctaTarget}
            whatsappNumber={whatsappNumber}
          />
        </div>
      </LandingLayer>
    </section>
  )
}

const Problem = ({ intro }: { readonly intro: string }) => (
  <section aria-label="Qué resolvemos" className="py-24 md:py-40">
    <div className={`${SITE_CONTAINER} flex flex-col gap-8`}>
      <Eyebrow>Qué resolvemos</Eyebrow>
      <p
        data-reveal=""
        className="max-w-5xl font-display text-h2 font-light md:text-statement"
      >
        {intro}
      </p>
    </div>
  </section>
)

const Includes = ({ service }: { readonly service: PublicService }) => (
  <section aria-labelledby="includes-title" className="pb-24 md:pb-40">
    <div className={`${SITE_CONTAINER} flex flex-col gap-12`}>
      <div className="flex flex-col gap-6">
        <Eyebrow>Qué incluye</Eyebrow>
        <h2
          id="includes-title"
          className="max-w-3xl font-display text-h2 font-light md:text-statement"
        >
          <LightUpWords>
            <HighlightedText
              text="Todo lo que incluye."
              phrases={['incluye']}
              byWord
            />
          </LightUpWords>
        </h2>
      </div>
      <ol
        data-reveal-items=""
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {service.includes.map((item, index) => (
          <li
            key={item.title}
            className="flex flex-col gap-3 rounded-card border border-line-subtle bg-night-900 p-6 md:p-8"
          >
            <span className="font-mono text-label text-cyan-300">
              {number(index)}
            </span>
            <h3 className="font-display text-h4 font-semibold">{item.title}</h3>
            {item.description === '' ? null : (
              <p className="text-body text-content-secondary">
                {item.description}
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  </section>
)

const Steps = () => (
  <section
    aria-labelledby="steps-title"
    className="bg-surface-light py-24 text-content-on-light md:py-40"
  >
    <div
      className={`${SITE_CONTAINER} grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20`}
    >
      <div data-reveal="" className="flex flex-col gap-6">
        <Eyebrow tone="light">Cómo lo hacemos</Eyebrow>
        <h2
          id="steps-title"
          className="font-display text-h2 font-light md:text-statement"
        >
          Cuatro pasos,{' '}
          <span className="bg-linear-90 from-cyan-700 to-indigo-700 bg-clip-text text-transparent">
            siempre contigo
          </span>
          .
        </h2>
      </div>
      <ol data-reveal-items="" className="flex flex-col">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex gap-5 border-t border-charcoal-900/14 py-6"
          >
            <span className="pt-1 font-mono text-label text-cyan-700">
              {number(index)}
            </span>
            <div className="flex flex-col gap-2">
              <h3 className="font-display text-h4 font-semibold">
                {step.title}
              </h3>
              <p className="text-body text-charcoal-900/72">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
)

type PublicServiceScreenProps = {
  readonly slug: string
}

/** Public detail at /servicios/[address]. */
export const PublicServiceScreen = async ({
  slug,
}: PublicServiceScreenProps) => {
  const [service, contact] = await Promise.all([
    loadPublicService(slug),
    loadPublicSiteSettings(),
  ])
  if (!service) notFound()

  return (
    <ScrollScenes>
      <Hero service={service} whatsappNumber={contact.whatsappNumber} />
      {service.intro === '' ? null : <Problem intro={service.intro} />}
      {service.includes.length > 0 ? <Includes service={service} /> : null}
      <Steps />
      <RelatedProjectSection category={service.key} />
    </ScrollScenes>
  )
}

/** Title, description and share image from the service's SEO fields. */
export const publicServiceMetadata = async (
  slug: string,
): Promise<Metadata> => {
  const service = await loadPublicService(slug)
  if (!service) return { title: 'Servicio no encontrado' }
  const title = service.seoTitle ?? service.name
  const photo = SERVICE_PHOTOS[service.key]
  const images = [
    service.image
      ? {
          url: service.image.url,
          width: service.image.width,
          height: service.image.height,
          alt: service.image.alt,
        }
      : { url: photo.src, width: photo.width, height: photo.height, alt: '' },
  ]
  return {
    title: service.seoTitle ? { absolute: service.seoTitle } : service.name,
    description: service.seoDescription,
    alternates: { canonical: service.href },
    openGraph: {
      ...SITE_OPEN_GRAPH,
      type: 'website',
      title,
      description: service.seoDescription,
      url: service.href,
      images,
    },
  }
}
