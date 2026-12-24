import 'server-only'
import { SITE_CONTAINER, SITE_OPEN_GRAPH } from '@modules/site'
import { ArrowRightIcon, Eyebrow } from '@shared/ui'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { CaseGallery, CaseSectionBlock, GradientLead } from './caseSections'
import { loadCase } from './publicProjectData'
import type { CaseFact, PublicCase } from './publicProjectView'

const caseNumber = (number: number): string => String(number).padStart(2, '0')

const CaseHero = ({ view }: { readonly view: PublicCase }) => (
  <section className="relative isolate flex min-h-[640px] items-end overflow-hidden pt-36 pb-16 md:h-[860px] md:pb-24">
    {view.cover ? (
      <Image
        src={view.cover.url}
        alt={view.cover.alt}
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
    ) : null}
    <span
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(11_16_32/0.96),rgb(11_16_32/0.7)_45%,rgb(11_16_32/0.05))]"
    />
    <span
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 -z-10 h-65 bg-linear-to-t from-night-950 to-transparent"
    />
    <div className={`${SITE_CONTAINER} flex flex-col gap-7`}>
      <Eyebrow>
        {`Proyecto ${caseNumber(view.number)}`}
        {view.card.label === '' ? null : ` · ${view.card.label}`}
      </Eyebrow>
      <h1 className="max-w-5xl font-display text-h2 font-light md:text-h1 xl:text-hero">
        <GradientLead text={view.card.title} />
      </h1>
      <p className="max-w-140 text-body-lg text-content-primary/74">
        {view.card.summary}
      </p>
    </div>
  </section>
)

const FactValue = ({ fact }: { readonly fact: CaseFact }) =>
  fact.href ? (
    <a
      href={fact.href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 text-cyan-300 hover:underline"
    >
      {fact.value}
      <ArrowRightIcon width={18} height={18} />
    </a>
  ) : (
    fact.value
  )

const CaseFacts = ({ facts }: { readonly facts: readonly CaseFact[] }) => (
  <section aria-label="Datos del proyecto" className="py-16 md:py-20">
    <dl
      className={`${SITE_CONTAINER} grid gap-8 sm:grid-cols-2 lg:grid-cols-4`}
    >
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="flex flex-col gap-2 border-t border-white/14 pt-5"
        >
          <dt className="font-mono text-label text-content-tertiary uppercase">
            {fact.label}
          </dt>
          <dd className="font-display text-h4 font-semibold">
            <FactValue fact={fact} />
          </dd>
        </div>
      ))}
    </dl>
  </section>
)

const NextCase = ({
  next,
}: {
  readonly next: NonNullable<PublicCase['next']>
}) => (
  <Link
    href={next.href}
    className="group relative isolate flex h-105 items-center justify-center overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cyan-300 md:h-140"
  >
    {next.image ? (
      <Image
        src={next.image.url}
        alt=""
        fill
        sizes="100vw"
        className="-z-20 scale-110 object-cover blur-xl transition-[scale,filter] duration-(--duration-sheen) ease-out-soft group-hover:scale-115 group-hover:blur-lg group-focus-visible:scale-115 group-focus-visible:blur-lg motion-reduce:transition-none"
      />
    ) : null}
    {/* The cover often carries the client's logo: blurred and dimmed it only
        lends its colour, so the title reads first. */}
    <span
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-night-950/80 transition-colors duration-(--duration-sheen) ease-out-soft group-hover:bg-night-950/70 group-focus-visible:bg-night-950/70"
    />
    <span
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_50%_50%,rgb(11_16_32/0.85),transparent)]"
    />
    <span className="flex flex-col items-center gap-5 px-6 text-center">
      <Eyebrow>Siguiente caso</Eyebrow>
      <span className="font-display text-h2 font-light md:text-h1 xl:text-[88px] xl:leading-[1.04] xl:tracking-[-4px]">
        <span className="text-gradient-luminous">{next.title}</span>{' '}
        <span className="inline-block transition-transform duration-(--duration-slow) ease-out-soft group-hover:translate-x-2 group-focus-visible:translate-x-2 motion-reduce:transform-none">
          →
        </span>
      </span>
    </span>
  </Link>
)

type PublicCaseScreenProps = {
  readonly slug: string
}

/** Public case at /proyectos/[address]. */
export const PublicCaseScreen = async ({ slug }: PublicCaseScreenProps) => {
  const view = await loadCase(slug)
  if (!view) notFound()

  return (
    <>
      <CaseHero view={view} />
      <CaseFacts facts={view.facts} />
      {view.sections.map((section) => (
        <CaseSectionBlock key={section.id} section={section} />
      ))}
      {view.gallery.length > 0 ? <CaseGallery images={view.gallery} /> : null}
      {view.next ? <NextCase next={view.next} /> : null}
    </>
  )
}

/** Title, description and share image from the case's SEO fields. */
export const publicCaseMetadata = async (slug: string): Promise<Metadata> => {
  const view = await loadCase(slug)
  if (!view) return { title: 'Proyecto no encontrado' }
  const images = view.cover
    ? [
        {
          url: view.cover.url,
          width: view.cover.width,
          height: view.cover.height,
          alt: view.cover.alt,
        },
      ]
    : []
  return {
    title: view.seoTitle,
    description: view.seoDescription,
    alternates: { canonical: view.card.href },
    openGraph: {
      ...SITE_OPEN_GRAPH,
      type: 'article',
      title: view.seoTitle,
      description: view.seoDescription,
      url: view.card.href,
      images,
    },
  }
}
