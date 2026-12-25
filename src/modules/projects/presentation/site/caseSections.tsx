import {
  SITE_CONTAINER as CONTAINER,
  HighlightedText,
  LightUpWords,
} from '@modules/site'
import { Eyebrow, Glow } from '@shared/ui'
import Image from 'next/image'

import type { ResultsSection } from '../../domain/project'
import type {
  CaseSection,
  CaseSolution,
  PublicImage,
} from './publicProjectView'

/** First word in the brand gradient, the rest as it is. */
type GradientLeadProps = {
  readonly text: string
  /** Gradient class for the first word; the luminous one on night. */
  readonly gradient?: string
}

const LIGHT_GRADIENT =
  'bg-linear-90 from-cyan-700 to-indigo-700 bg-clip-text text-transparent'

export const GradientLead = ({
  text,
  gradient = 'text-gradient-luminous',
}: GradientLeadProps) => {
  const [first = '', ...rest] = text.split(' ')
  return (
    <>
      <span className={gradient}>{first}</span>
      {rest.length > 0 ? ` ${rest.join(' ')}` : null}
    </>
  )
}

const ChallengeBlock = ({
  title,
  body,
}: {
  readonly title: string
  readonly body: string
}) => (
  <section className="relative isolate overflow-x-clip py-24 md:py-40">
    <Glow color="violet" className="-top-40 -right-60 size-[720px]" />
    <div className={`${CONTAINER} flex flex-col gap-8`}>
      <Eyebrow>El reto</Eyebrow>
      <h2 className="max-w-5xl font-display text-h2 font-light md:text-statement">
        <LightUpWords>
          <HighlightedText text={title} phrases={[]} byWord />
        </LightUpWords>
      </h2>
      {body === '' ? null : (
        <p
          data-reveal=""
          className="max-w-3xl text-body-lg whitespace-pre-line text-content-secondary"
        >
          {body}
        </p>
      )}
    </div>
  </section>
)

const SolutionBlock = ({ section }: { readonly section: CaseSolution }) => (
  <section className="py-16 md:py-24">
    <div
      className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-[700px_1fr] lg:gap-20`}
    >
      {section.image ? (
        <Image
          src={section.image.url}
          alt={section.image.alt}
          width={section.image.width}
          height={section.image.height}
          sizes="(min-width: 1024px) 700px, 100vw"
          data-reveal="image"
          className="aspect-[700/520] w-full rounded-card object-cover"
        />
      ) : null}
      <div className="flex flex-col gap-6">
        <Eyebrow>Lo que hicimos</Eyebrow>
        <h2 className="font-display text-h2 font-light">
          <LightUpWords>
            {section.title ? (
              <HighlightedText text={section.title} phrases={[]} byWord />
            ) : (
              <HighlightedText
                text="Cómo lo resolvimos."
                phrases={['resolvimos.']}
                byWord
              />
            )}
          </LightUpWords>
        </h2>
        <p
          data-reveal=""
          className="text-body-lg whitespace-pre-line text-content-secondary"
        >
          {section.body}
        </p>
      </div>
    </div>
  </section>
)

const ResultsBlock = ({ section }: { readonly section: ResultsSection }) => (
  <section className="bg-surface-light py-24 text-content-on-light md:py-40">
    <div className={`${CONTAINER} flex flex-col gap-14`}>
      <Eyebrow tone="light">El resultado</Eyebrow>
      <h2 className="max-w-5xl font-display text-h2 font-light md:text-h1">
        <GradientLead text={section.title} gradient={LIGHT_GRADIENT} />
      </h2>
      <dl data-reveal-items="" className="grid gap-10 md:grid-cols-3">
        {section.items.map((item) => (
          <div
            key={`${item.value}-${item.label}`}
            className="flex flex-col gap-3 border-t border-charcoal-900/14 pt-6"
          >
            <dt className="order-2 text-body text-gray-600">{item.label}</dt>
            <dd
              className={`order-1 font-display text-h1 font-light md:text-title ${LIGHT_GRADIENT}`}
            >
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
      {section.note === '' ? null : (
        <p className="text-note text-gray-600">{section.note}</p>
      )}
    </div>
  </section>
)

const QuoteBlock = ({
  quote,
  author,
  role,
}: {
  readonly quote: string
  readonly author: string
  readonly role: string
}) => (
  <section className="py-24 md:py-32">
    <figure
      data-reveal=""
      className={`${CONTAINER} flex max-w-5xl flex-col gap-8`}
    >
      <blockquote className="font-display text-h3 font-light md:text-h2">
        “{quote}”
      </blockquote>
      <figcaption className="flex flex-col gap-1">
        <span className="font-display text-h4 font-medium">{author}</span>
        {role === '' ? null : (
          <span className="text-note text-content-tertiary">{role}</span>
        )}
      </figcaption>
    </figure>
  </section>
)

export const CaseSectionBlock = ({
  section,
}: {
  readonly section: CaseSection
}) => {
  if (section.kind === 'challenge') {
    return <ChallengeBlock title={section.title} body={section.body} />
  }
  if (section.kind === 'solution') return <SolutionBlock section={section} />
  if (section.kind === 'results') return <ResultsBlock section={section} />
  return (
    <QuoteBlock
      quote={section.quote}
      author={section.author}
      role={section.role}
    />
  )
}

/** Alternating wide and narrow photos, two to a row. */
export const CaseGallery = ({
  images,
}: {
  readonly images: readonly PublicImage[]
}) => (
  <section aria-label="Galería" className="py-24 md:py-40">
    <div className={`${CONTAINER} flex flex-col gap-10`}>
      <Eyebrow>Galería</Eyebrow>
      <div data-reveal-items="image" className="grid gap-6 md:grid-cols-5">
        {images.map((image, index) => (
          <Image
            key={image.url}
            src={image.url}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes="(min-width: 768px) 60vw, 100vw"
            className={`h-80 w-full rounded-card object-cover md:h-120 ${index % 4 === 0 || index % 4 === 3 ? 'md:col-span-3' : 'md:col-span-2'}`}
          />
        ))}
      </div>
    </div>
  </section>
)
