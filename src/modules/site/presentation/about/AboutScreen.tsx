import { Eyebrow, Glow } from '@shared/ui'
import Image from 'next/image'
import type { ReactNode } from 'react'

import { INTRO_PENDING_SCRIPT } from '../ComingSoonMotion'
import { HighlightedText, highlightParts } from '../home/highlight'
import { LightUpWords } from '../scroll/LightUpWords'
import { RisingWords } from '../scroll/RisingWords'
import { SITE_CONTAINER } from '../siteLayout'
import { AboutMotion } from './AboutMotion'
import costa from './costa-de-miraflores-de-noche.jpg'
import portada from './portada-escritorio-san-isidro.jpg'

type Item = { readonly title: string; readonly text: string }
type Stat = { readonly value: string; readonly label: string }

export type AboutScreenProps = {
  readonly hero: { readonly title: string; readonly text: string }
  readonly history: {
    readonly title: string
    readonly text: string
    readonly mission: string
    readonly vision: string
  }
  readonly origin: {
    readonly title: string
    readonly text: string
    readonly stats: readonly Stat[]
  }
  readonly values: { readonly title: string; readonly items: readonly Item[] }
  readonly pillars: {
    readonly title: string
    readonly items: readonly Item[]
  }
  /** ¿Conversamos?, the closing section with the form. */
  readonly closing: ReactNode
}

const pad = (value: number): string => String(value).padStart(2, '0')

const TITLE =
  'font-display text-[40px] leading-[1.06] font-light tracking-[-1.5px] md:text-h1'

/** 01 · Portada: the desk by the river at dusk. */
const Hero = ({ hero }: { readonly hero: AboutScreenProps['hero'] }) => (
  <section
    data-scene="hero"
    className="relative isolate flex min-h-svh flex-col overflow-hidden"
  >
    <div aria-hidden="true" className="absolute inset-0 -z-20">
      <Image
        data-intro="photo"
        src={portada}
        alt=""
        priority
        placeholder="blur"
        sizes="100vw"
        className="size-full object-cover object-[60%_center]"
      />
      <span className="absolute inset-0 bg-linear-to-r from-night-950/96 via-night-950/70 via-45% to-night-950/5 max-md:bg-night-950/65" />
      <span className="absolute inset-x-0 bottom-0 h-65 bg-linear-to-b from-night-950/0 to-night-950/95" />
    </div>
    <div data-intro="glows" aria-hidden="true" className="-z-10">
      <Glow className="-bottom-96 -left-104 size-[1000px]" />
    </div>
    <div
      data-hero-text=""
      className={`${SITE_CONTAINER} flex flex-1 flex-col justify-end gap-7 pt-36 pb-24 md:pb-35`}
    >
      <div data-intro="eyebrow">
        <Eyebrow>Nosotros</Eyebrow>
      </div>
      <h1 className="max-w-275 font-display text-[48px] leading-[1.06] font-light tracking-[-1.5px] sm:text-title lg:text-[112px] lg:leading-[1.08] lg:tracking-[-4px]">
        {highlightParts(hero.title, ['navike21.', 'navike21']).map((part) => (
          <RisingWords
            key={`${part.highlighted}-${part.text}`}
            text={part.text}
            {...(part.highlighted
              ? { className: 'text-gradient-luminous' }
              : {})}
          />
        ))}
      </h1>
      <p
        data-intro="lead"
        className="max-w-140 text-body text-content-secondary md:text-body-lg"
      >
        {hero.text}
      </p>
    </div>
  </section>
)

const PurposeCard = ({
  label,
  text,
}: {
  readonly label: string
  readonly text: string
}) => (
  <li
    data-reveal=""
    className="flex flex-col gap-4 rounded-[28px] border border-line-subtle bg-night-900 p-8 md:p-10"
  >
    <h3 className="font-mono text-label font-medium text-cyan-300 uppercase">
      {label}
    </h3>
    <p className="font-display text-[22px] leading-[1.4] font-light text-white/92 md:text-[26px]">
      {text}
    </p>
  </li>
)

/** 02 · Nuestra historia: the story lights up as you read; mission and vision. */
const History = ({
  history,
}: {
  readonly history: AboutScreenProps['history']
}) => (
  <section data-scene="history" className="py-24 md:py-40">
    <div className={`${SITE_CONTAINER} flex flex-col gap-14`}>
      <div className="grid gap-10 lg:grid-cols-[560px_1fr] lg:gap-24">
        <div data-reveal="" className="flex flex-col gap-7">
          <Eyebrow>Nuestra historia</Eyebrow>
          <h2 className="font-display text-[40px] leading-[1.06] font-light tracking-[-1.5px] md:text-[56px] md:leading-[1.04] md:tracking-[-2px]">
            {/* The history scene lights these words up with its text. */}
            <HighlightedText
              text={history.title}
              phrases={['nunca dejó de aprender.', 'nunca dejó de aprender']}
              byWord
            />
          </h2>
        </div>
        <p className="max-w-136 text-body-lg leading-[1.7] text-white/78">
          <HighlightedText text={history.text} phrases={[]} byWord />
        </p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
        {history.mission === '' ? null : (
          <PurposeCard label="Misión" text={history.mission} />
        )}
        {history.vision === '' ? null : (
          <PurposeCard label="Visión" text={history.vision} />
        )}
      </ul>
    </div>
  </section>
)

/** 03 · De Chiclayo a Lima: the Miraflores coast, moving slower than the page. */
const Origin = ({
  origin,
}: {
  readonly origin: AboutScreenProps['origin']
}) => (
  <section
    data-scene="origin"
    className="relative isolate flex min-h-[720px] items-center overflow-hidden py-24 md:min-h-[820px]"
  >
    <div aria-hidden="true" className="absolute inset-x-0 -inset-y-[8%] -z-10">
      <Image
        data-parallax=""
        src={costa}
        alt=""
        placeholder="blur"
        sizes="100vw"
        className="size-full object-cover object-[30%_center]"
      />
    </div>
    <span
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--color-night-950)_0%,rgb(11_16_32/0.25)_30%,rgb(11_16_32/0.5)_70%,var(--color-night-950)_100%)] max-md:bg-night-950/55"
    />
    <div className={SITE_CONTAINER}>
      <div data-reveal="" className="flex max-w-190 flex-col gap-6">
        <Eyebrow>De Chiclayo a Lima</Eyebrow>
        <h2 className={TITLE}>
          <LightUpWords>
            <HighlightedText
              text={origin.title}
              phrases={['crecimos en Lima.', 'crecimos en Lima']}
              byWord
            />
          </LightUpWords>
        </h2>
        <p className="max-w-140 text-body text-white/80 md:text-body-lg">
          {origin.text}
        </p>
        {origin.stats.length === 0 ? null : (
          <dl className="flex flex-wrap gap-x-16 gap-y-6 pt-4">
            {origin.stats.map((stat) => (
              <div key={stat.value} className="flex flex-col-reverse gap-1">
                <dt className="text-note text-white/70">{stat.label}</dt>
                <dd className="text-gradient-luminous font-display text-[44px] leading-[1.08] font-light tracking-[-1px] md:text-[56px]">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  </section>
)

/** 04 · Nuestros valores: four white cards on the light background. */
const Values = ({
  values,
}: {
  readonly values: AboutScreenProps['values']
}) => (
  <section className="bg-surface-light py-24 text-content-on-light md:py-40">
    <div className={`${SITE_CONTAINER} flex flex-col gap-12 md:gap-14`}>
      <div data-reveal="" className="flex flex-col gap-7">
        <Eyebrow tone="light">Nuestros valores</Eyebrow>
        <h2 className={`${TITLE} max-w-225`}>
          <HighlightedText
            text={values.title}
            phrases={['somos.', 'somos']}
            tone="light"
          />
        </h2>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
        {values.items.map((item) => (
          <li
            key={item.title}
            data-reveal=""
            className="flex flex-col gap-3.5 rounded-card border border-charcoal-900/8 bg-white px-7 py-8"
          >
            <h3 className="font-display text-h4 font-semibold">{item.title}</h3>
            <p className="text-body text-gray-600">{item.text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
)

/** 05 · Nuestros 5 pilares: one row per pillar, between thin lines. */
const Pillars = ({
  pillars,
}: {
  readonly pillars: AboutScreenProps['pillars']
}) => (
  <section className="relative isolate overflow-hidden py-24 md:py-40">
    <Glow className="-top-50 -right-80 size-[1000px]" />
    <div className={`${SITE_CONTAINER} flex flex-col gap-12 md:gap-14`}>
      <div data-reveal="" className="flex flex-col gap-7">
        <Eyebrow>Nuestros 5 pilares</Eyebrow>
        <h2 className={`${TITLE} max-w-225`}>
          <LightUpWords>
            <HighlightedText
              text={pillars.title}
              phrases={['en cada proyecto.', 'en cada proyecto']}
              byWord
            />
          </LightUpWords>
        </h2>
      </div>
      <ol className="flex flex-col border-b border-line-base">
        {pillars.items.map((item, index) => (
          <li
            key={item.title}
            data-reveal=""
            className="grid gap-2 border-t border-line-base py-7 md:grid-cols-[120px_1fr] md:items-center md:gap-x-12 md:py-8 lg:grid-cols-[120px_460px_1fr]"
          >
            <span className="text-gradient-luminous font-display text-[36px] leading-[1.08] font-light tracking-[-1px] md:text-h2">
              {pad(index + 1)}
            </span>
            <h3 className="font-display text-[22px] leading-[1.25] font-semibold md:text-h3">
              {item.title}
            </h3>
            <p className="text-body text-white/66 md:col-start-2 md:text-body-lg lg:col-start-auto">
              {item.text}
            </p>
          </li>
        ))}
      </ol>
    </div>
  </section>
)

/** /nosotros: who we are, where we come from and what we hold to. */
export const AboutScreen = (props: AboutScreenProps) => (
  <AboutMotion>
    {/* oxlint-disable-next-line react/no-danger -- fixed inline script, no user input */}
    <script dangerouslySetInnerHTML={{ __html: INTRO_PENDING_SCRIPT }} />
    <Hero hero={props.hero} />
    <History history={props.history} />
    <Origin origin={props.origin} />
    <Values values={props.values} />
    <Pillars pillars={props.pillars} />
    {props.closing}
  </AboutMotion>
)
