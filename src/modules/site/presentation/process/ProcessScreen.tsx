import { Eyebrow, Glow } from '@shared/ui'
import type { ReactNode } from 'react'

import { INTRO_PENDING_SCRIPT } from '../ComingSoonMotion'
import { HighlightedText, highlightParts } from '../home/highlight'
import { LightUpWords } from '../scroll/LightUpWords'
import { RisingWords } from '../scroll/RisingWords'
import { SITE_CONTAINER } from '../siteLayout'
import { ProcessMotion } from './ProcessMotion'
import { StepArt, StepArtGradient } from './StepArt'
import type { ProcessStep } from './StepItem'

type Item = { readonly title: string; readonly text: string }

type Deliverable = Item & {
  /** What the client does at this stage, such as "Lo apruebas". */
  readonly mark: string
}

export type ProcessScreenProps = {
  readonly hero: { readonly title: string; readonly text: string }
  /** The phrase under the cover; blank hides it. */
  readonly statement: string
  readonly steps: {
    readonly title: string
    readonly items: readonly ProcessStep[]
  }
  readonly deliverables: {
    readonly title: string
    readonly items: readonly Deliverable[]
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

const STEPS_STAGE = [
  'grid gap-4 pb-24 md:pb-40',
  // Pinned on wide screens: the drawing on the left, the step and the list
  // of steps on the right, as in the final design.
  'data-[pinned=on]:h-svh data-[pinned=on]:grid-cols-[minmax(0,520px)_minmax(0,1fr)] data-[pinned=on]:grid-rows-[1fr_auto_auto_1fr] data-[pinned=on]:gap-x-24 data-[pinned=on]:gap-y-0 data-[pinned=on]:pb-0 data-[pinned=on]:[grid-template-areas:"art_."_"art_copy"_"art_list"_"art_."]',
].join(' ')

const StepCard = ({
  step,
  index,
  count,
}: {
  readonly step: ProcessStep
  readonly index: number
  readonly count: number
}) => (
  <article
    data-step-card=""
    className="grid items-center gap-7 py-10 in-data-[pinned=on]:contents lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-24 lg:py-15"
  >
    <div className="in-data-[pinned=on]:self-center in-data-[pinned=on]:[grid-area:art] short:max-w-110">
      <StepArt index={index} />
    </div>
    <div data-step-copy="" className="in-data-[pinned=on]:[grid-area:copy]">
      <p className="font-mono text-label text-cyan-700">
        Paso {pad(index + 1)} de {pad(count)}
      </p>
      <h3 className="mt-3.5 mb-4.5 text-gradient-deep font-display text-[44px] leading-[1.06] font-light tracking-[-1.5px] lg:text-h1 short:text-statement">
        {step.title}
      </h3>
      <p className="max-w-115 text-body-lg text-gray-600">{step.text}</p>
    </div>
  </article>
)

/** The list of steps beside the drawing, marking the one in front. */
const StepList = ({ steps }: { readonly steps: readonly ProcessStep[] }) => (
  <ol
    data-step-list=""
    aria-hidden="true"
    className="mt-9 hidden flex-col in-data-[pinned=on]:flex in-data-[pinned=on]:[grid-area:list] short:mt-5"
  >
    {steps.map((step, index) => (
      <li
        key={step.title}
        data-step-item=""
        className="relative flex items-baseline gap-4 py-2.5 pl-4.5 opacity-50 short:py-1.5"
      >
        <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-charcoal-900/12" />
        <span
          data-step-fill=""
          className="absolute inset-y-2 left-0 w-0.5 origin-top scale-y-0 rounded-full bg-gradient-brand"
        />
        <span className="font-mono text-label text-cyan-700">
          {pad(index + 1)}
        </span>
        <span className="font-display text-[18px] leading-[1.3] font-semibold">
          {step.title}
        </span>
      </li>
    ))}
  </ol>
)

const Steps = ({ steps }: { readonly steps: ProcessScreenProps['steps'] }) => (
  <section
    data-scene="steps"
    aria-label="Los pasos"
    className="relative bg-surface-light text-content-on-light"
  >
    <StepArtGradient />
    <div
      data-reveal=""
      className={`${SITE_CONTAINER} flex flex-col gap-6 pt-24 pb-4 md:pt-35`}
    >
      <Eyebrow>Los cuatro pasos</Eyebrow>
      <h2 className={`${TITLE} max-w-205`}>
        <LightUpWords>
          <HighlightedText
            text={steps.title}
            phrases={['tú decides.']}
            byWord
            tone="light"
          />
        </LightUpWords>
      </h2>
    </div>
    <div data-steps-stage="" className={`${SITE_CONTAINER} ${STEPS_STAGE}`}>
      {steps.items.map((step, index) => (
        <StepCard
          key={step.title}
          step={step}
          index={index}
          count={steps.items.length}
        />
      ))}
      <StepList steps={steps.items} />
    </div>
  </section>
)

/** The phrase under the cover, lit word by word with the scroll. */
const Statement = ({ text }: { readonly text: string }) => (
  <section className="pt-[14svh] pb-[22svh]">
    <div className={SITE_CONTAINER}>
      <p className="max-w-280 font-display text-[34px] leading-[1.08] font-light tracking-[-1px] md:text-statement lg:text-[72px]">
        <LightUpWords>
          <HighlightedText
            text={text}
            phrases={['entender tu negocio,']}
            byWord
          />
        </LightUpWords>
      </p>
    </div>
  </section>
)

/** A ring with a check, before what the client does at this stage. */
const MarkCheck = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5 shrink-0">
    <circle
      cx="10"
      cy="10"
      r="8.5"
      fill="none"
      stroke="rgb(74 225 255 / 0.4)"
      strokeWidth="1.5"
    />
    <path
      data-mark-check=""
      d="M6.2 10.4 L8.8 13 L14 7.6"
      fill="none"
      stroke="var(--color-cyan-300)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={100}
    />
  </svg>
)

const Deliverables = ({
  deliverables,
}: {
  readonly deliverables: ProcessScreenProps['deliverables']
}) => (
  <section className="py-24 md:py-40">
    <div className={`${SITE_CONTAINER} flex flex-col gap-12 md:gap-16`}>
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
      <div data-deliverables="" className="relative lg:mt-6">
        {/* The line that joins the cards, drawn with the scroll. */}
        <svg
          viewBox="0 0 1240 2"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-x-0 -top-6.5 hidden h-0.5 w-full overflow-visible lg:block"
        >
          <defs>
            <linearGradient
              id="process-deliverables-line"
              x1="0"
              y1="0"
              x2="1240"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="var(--color-cyan-300)" />
              <stop offset="1" stopColor="var(--color-violet-300)" />
            </linearGradient>
          </defs>
          <path
            data-deliverables-line=""
            d="M0 1 H1240"
            pathLength={100}
            fill="none"
            stroke="url(#process-deliverables-line)"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <ul className="grid gap-4 pl-7 sm:grid-cols-2 sm:pl-0 md:gap-6 lg:grid-cols-4">
          {deliverables.items.map((item, index) => (
            <li
              key={item.title}
              data-deliverable=""
              className="relative flex flex-col gap-3 rounded-card border border-line-subtle bg-night-900 px-6.5 pt-7 pb-6"
            >
              {/* On the phone the node sits on a line down the left that
                  joins the cards; on wide screens, on the line above them. */}
              <span
                data-node=""
                aria-hidden="true"
                className="absolute top-8 -left-7 size-3 rounded-full border-2 border-cyan-500 bg-night-950 sm:hidden lg:-top-8 lg:left-6.5 lg:block"
              />
              {index < deliverables.items.length - 1 ? (
                <span
                  data-rail=""
                  aria-hidden="true"
                  className="absolute top-9.5 -bottom-13.5 -left-[22.75px] w-[1.5px] origin-top bg-linear-to-b from-cyan-300 to-violet-300 sm:hidden"
                />
              ) : null}
              <span className="font-mono text-label text-cyan-300">
                {pad(index + 1)}
              </span>
              <h3 className="font-display text-h4 font-semibold">
                {item.title}
              </h3>
              <p className="text-body text-content-secondary">{item.text}</p>
              {item.mark === '' ? null : (
                <p className="mt-auto flex items-center gap-2.5 border-t border-line-subtle pt-4 font-mono text-label text-cyan-300">
                  <MarkCheck />
                  {item.mark}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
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
            data-principle=""
            className="relative flex flex-col gap-3 border-t border-line-strong pt-7"
          >
            {/* Fills with the gradient, left to right, with the scroll. */}
            <span
              data-principle-line=""
              aria-hidden="true"
              className="absolute inset-x-0 -top-px h-px origin-left bg-linear-to-r from-cyan-300 to-violet-300"
            />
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

/** /como-trabajamos: the phrase, the four steps, what you get and how we work with you. */
export const ProcessScreen = (props: ProcessScreenProps) => (
  <ProcessMotion>
    {/* oxlint-disable-next-line react/no-danger -- fixed inline script, no user input */}
    <script dangerouslySetInnerHTML={{ __html: INTRO_PENDING_SCRIPT }} />
    <Hero hero={props.hero} />
    {props.statement === '' ? null : <Statement text={props.statement} />}
    <Steps steps={props.steps} />
    <Deliverables deliverables={props.deliverables} />
    <Principles principles={props.principles} />
    {props.closing}
  </ProcessMotion>
)
