import { Eyebrow, Glow } from '@shared/ui'
import Image from 'next/image'
import type { ReactNode } from 'react'

import { INTRO_PENDING_SCRIPT } from '../ComingSoonMotion'
import { HighlightedText, highlightParts } from '../home/highlight'
import { LightUpWords } from '../scroll/LightUpWords'
import { RisingWords } from '../scroll/RisingWords'
import { SITE_CONTAINER } from '../siteLayout'
import { ProcessMotion } from './ProcessMotion'
import { StepItem, type ProcessStep } from './StepItem'
import taller from './taller-de-planificacion.jpg'

type Item = { readonly title: string; readonly text: string }

export type ProcessScreenProps = {
  readonly hero: { readonly title: string; readonly text: string }
  readonly steps: readonly ProcessStep[]
  readonly deliverables: {
    readonly title: string
    readonly items: readonly Item[]
  }
  readonly principles: {
    readonly title: string
    readonly items: readonly Item[]
  }
  /** ¿Conversamos?, the closing section with the form. */
  readonly closing: ReactNode
}

const pad = (value: number): string => String(value).padStart(2, '0')

const TITLE =
  'font-display text-[40px] leading-[1.06] font-light tracking-[-1.5px] md:text-h1'

const Hero = ({ hero }: { readonly hero: ProcessScreenProps['hero'] }) => (
  <section className="relative isolate overflow-hidden pt-36 pb-20 md:pt-60 md:pb-35">
    <div data-intro="glows" aria-hidden="true" className="-z-10">
      <Glow color="violet" className="-top-50 -left-125 size-[1300px]" />
      <Glow className="-top-88 -right-40 size-[900px]" />
    </div>
    <div
      data-hero-text=""
      className={`${SITE_CONTAINER} flex flex-col gap-10 md:gap-14`}
    >
      <div data-intro="eyebrow">
        <Eyebrow>Cómo trabajamos</Eyebrow>
      </div>
      <h1 className="max-w-300 font-display text-[48px] leading-[1.06] font-light tracking-[-1.5px] md:text-title lg:text-hero lg:leading-[1.08]">
        {highlightParts(hero.title, ['paso a paso.', 'paso a paso']).map(
          (part) => (
            <RisingWords
              key={`${part.highlighted}-${part.text}`}
              text={part.text}
              {...(part.highlighted
                ? { className: 'text-gradient-luminous' }
                : {})}
            />
          ),
        )}
      </h1>
      <p
        data-intro="lead"
        className="max-w-155 text-body text-content-secondary md:text-body-lg"
      >
        {hero.text}
      </p>
    </div>
  </section>
)

/** The big title of the step in front, shown while the chapter runs. */
const StepPanel = ({
  step,
  index,
  count,
}: {
  readonly step: ProcessStep
  readonly index: number
  readonly count: number
}) => (
  <div
    data-panel=""
    aria-hidden="true"
    className="flex flex-col gap-5 transition-[opacity,translate] duration-(--duration-slow) ease-out-soft [grid-area:1/1] data-[state=idle]:translate-y-4 data-[state=idle]:opacity-0"
  >
    <p className="font-mono text-label text-cyan-700">
      Paso {pad(index + 1)} de {pad(count)}
    </p>
    <p className="text-gradient-deep font-display text-statement font-light lg:text-h1">
      {step.title}
    </p>
    <p className="max-w-120 text-body-lg text-gray-600">{step.text}</p>
  </div>
)

const Steps = ({ steps }: { readonly steps: readonly ProcessStep[] }) => (
  <section
    data-scene="steps"
    aria-label="Los pasos"
    className="bg-surface-light text-content-on-light"
  >
    <div
      className={`${SITE_CONTAINER} grid min-h-svh items-center gap-12 py-24 md:py-40 lg:grid-cols-[520px_1fr] lg:gap-30 short:gap-16 short:pt-26 short:pb-8`}
    >
      <Image
        src={taller}
        alt="Una mano pega una nota adhesiva sobre bocetos de pantallas en la pared."
        placeholder="blur"
        sizes="(min-width: 1024px) 520px, 100vw"
        className="aspect-[4/5] w-full rounded-card object-cover lg:aspect-[520/640] short:max-h-[calc(100svh-9rem)]"
      />
      <div className="flex flex-col gap-4">
        <div className="hidden in-data-[panels=on]:grid">
          {steps.map((step, index) => (
            <StepPanel
              key={step.title}
              step={step}
              index={index}
              count={steps.length}
            />
          ))}
        </div>
        <ol className="flex flex-col pt-4 short:pt-0">
          {steps.map((step, index) => (
            <StepItem key={step.title} step={step} index={index} />
          ))}
        </ol>
      </div>
    </div>
  </section>
)

const Deliverables = ({
  deliverables,
}: {
  readonly deliverables: ProcessScreenProps['deliverables']
}) => (
  <section className="py-24 md:py-40">
    <div className={`${SITE_CONTAINER} flex flex-col gap-12 md:gap-14`}>
      <div data-reveal="" className="flex flex-col gap-7">
        <Eyebrow>Lo que recibes</Eyebrow>
        <h2 className={`${TITLE} max-w-225`}>
          <LightUpWords>
            <HighlightedText
              text={deliverables.title}
              phrases={['concreto']}
              byWord
            />
          </LightUpWords>
        </h2>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
        {deliverables.items.map((item, index) => (
          <li
            key={item.title}
            data-reveal=""
            className="flex flex-col gap-3.5 rounded-card border border-line-subtle bg-night-900 px-7 py-8"
          >
            <span className="font-mono text-label text-cyan-300">
              {pad(index + 1)}
            </span>
            <h3 className="font-display text-h4 font-semibold">{item.title}</h3>
            <p className="text-body text-content-secondary">{item.text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
)

const Principles = ({
  principles,
}: {
  readonly principles: ProcessScreenProps['principles']
}) => (
  <section className="relative isolate overflow-hidden pb-28 md:pb-40">
    <Glow color="violet" className="top-25 -left-100 size-[1100px]" />
    <div className={`${SITE_CONTAINER} flex flex-col gap-12 md:gap-14`}>
      <div data-reveal="" className="flex flex-col gap-7">
        <Eyebrow>En cada proyecto</Eyebrow>
        <h2 className={`${TITLE} max-w-225`}>
          <LightUpWords>
            <HighlightedText
              text={principles.title}
              phrases={['Socios,']}
              byWord
            />
          </LightUpWords>
        </h2>
      </div>
      <ul className="grid gap-10 md:grid-cols-3 md:gap-12">
        {principles.items.map((item) => (
          <li
            key={item.title}
            data-reveal=""
            className="flex flex-col gap-3 border-t border-line-strong pt-7"
          >
            <h3 className="font-display text-[24px] leading-[1.25] font-semibold md:text-h3">
              {item.title}
            </h3>
            <p className="max-w-90 text-body text-content-secondary md:text-body-lg">
              {item.text}
            </p>
          </li>
        ))}
      </ul>
    </div>
  </section>
)

/** /como-trabajamos: the four steps, what you get and how we work with you. */
export const ProcessScreen = (props: ProcessScreenProps) => (
  <ProcessMotion>
    {/* oxlint-disable-next-line react/no-danger -- fixed inline script, no user input */}
    <script dangerouslySetInnerHTML={{ __html: INTRO_PENDING_SCRIPT }} />
    <Hero hero={props.hero} />
    <Steps steps={props.steps} />
    <Deliverables deliverables={props.deliverables} />
    <Principles principles={props.principles} />
    {props.closing}
  </ProcessMotion>
)
