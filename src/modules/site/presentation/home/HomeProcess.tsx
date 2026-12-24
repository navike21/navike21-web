import { ArrowLabel, Eyebrow } from '@shared/ui'
import Image from 'next/image'
import Link from 'next/link'

import { StepItem, type ProcessStep } from '../process/StepItem'
import { SITE_CONTAINER } from '../siteLayout'
import { HighlightedText } from './highlight'
import equipo from './images/equipo-reunion-clara.jpg'

export type HomeProcessTexts = {
  readonly number: string
  readonly title: string
  readonly steps: readonly ProcessStep[]
}

/** Secundario claro: the outlined button on light backgrounds. */
const LIGHT_BUTTON =
  'mt-4 short:mt-1 inline-flex h-14 short:h-12 w-fit items-center justify-center gap-2.5 rounded-full border border-charcoal-900/24 px-7 font-semibold text-content-on-light transition-colors hover:bg-charcoal-900/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700'

const KEY_WORDS = ['paso a paso.', 'paso a paso']

/** 04 · Cómo trabajamos: the photo stays while the steps change. */
export const HomeProcess = ({
  texts,
}: {
  readonly texts: HomeProcessTexts
}) => (
  <section
    data-scene="process"
    className="bg-surface-light text-content-on-light"
  >
    <div
      className={`${SITE_CONTAINER} grid min-h-svh items-center gap-12 py-24 md:py-40 lg:grid-cols-[440px_1fr] lg:gap-30 short:gap-16 short:pt-26 short:pb-8`}
    >
      <Image
        src={equipo}
        alt="Dos personas del equipo revisan un diseño en una tableta, en una oficina luminosa."
        placeholder="blur"
        sizes="(min-width: 1024px) 440px, 100vw"
        className="aspect-[4/5] w-full rounded-card object-cover lg:aspect-[440/600] short:max-h-[calc(100svh-9rem)]"
      />
      <div className="flex flex-col gap-7 short:gap-4">
        <Eyebrow tone="light">{`${texts.number} — Cómo trabajamos`}</Eyebrow>
        <h2 className="font-display text-[40px] leading-[1.06] font-light tracking-[-1.5px] md:text-statement md:leading-[1.04] short:text-[44px]">
          <HighlightedText
            text={texts.title}
            phrases={KEY_WORDS}
            tone="light"
          />
        </h2>
        <ol data-steps="" className="flex flex-col pt-4 short:pt-0">
          {texts.steps.map((step, index) => (
            <StepItem key={step.title} step={step} index={index} />
          ))}
        </ol>
        <Link href="/como-trabajamos" className={LIGHT_BUTTON}>
          <ArrowLabel size={20}>Ver cómo trabajamos</ArrowLabel>
        </Link>
      </div>
    </div>
  </section>
)
