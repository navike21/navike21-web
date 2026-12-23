import { Eyebrow } from '@shared/ui'
import Image from 'next/image'

import { SITE_CONTAINER } from '../siteLayout'
import { HighlightedText } from './highlight'
import equipo from './images/equipo-reunion-clara.jpg'

type ProcessStep = { readonly title: string; readonly text: string }

export type HomeProcessTexts = {
  readonly number: string
  readonly title: string
  readonly steps: readonly ProcessStep[]
}

const KEY_WORDS = ['paso a paso.', 'paso a paso']

/*
 * Without motion every step shows its text. With motion the section stays in
 * place while the steps light up one by one, and the motion marks the other
 * steps as idle (data-state="idle").
 */
const Step = ({
  step,
  index,
}: {
  readonly step: ProcessStep
  readonly index: number
}) => (
  <li data-step="" className="group/step flex gap-6 py-6">
    <span
      aria-hidden="true"
      className="w-0.5 shrink-0 rounded-full bg-gradient-brand transition-colors duration-(--duration-slow) group-data-[state=idle]/step:bg-charcoal-900/12 group-data-[state=idle]/step:bg-none"
    />
    <div className="flex flex-col gap-2">
      <h3 className="flex items-baseline gap-4">
        <span className="font-mono text-label text-cyan-700 transition-colors group-data-[state=idle]/step:text-gray-600">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="font-display text-h4 font-semibold text-content-on-light transition-colors group-data-[state=idle]/step:text-content-on-light/62">
          {step.title}
        </span>
      </h3>
      <div className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-(--duration-slow) ease-out-soft group-data-[state=idle]/step:grid-rows-[0fr] group-data-[state=idle]/step:opacity-0">
        <p className="overflow-hidden text-body text-gray-600">{step.text}</p>
      </div>
    </div>
  </li>
)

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
      className={`${SITE_CONTAINER} grid min-h-svh items-center gap-12 py-24 md:py-40 lg:grid-cols-[440px_1fr] lg:gap-30`}
    >
      <Image
        src={equipo}
        alt="Dos personas del equipo revisan un diseño en una tableta, en una oficina luminosa."
        placeholder="blur"
        sizes="(min-width: 1024px) 440px, 100vw"
        className="aspect-[4/5] w-full rounded-card object-cover lg:aspect-[440/600]"
      />
      <div className="flex flex-col gap-7">
        <Eyebrow tone="light">{`${texts.number} — Cómo trabajamos`}</Eyebrow>
        <h2 className="font-display text-[40px] leading-[1.06] font-light tracking-[-1.5px] md:text-statement md:leading-[1.04]">
          <HighlightedText
            text={texts.title}
            phrases={KEY_WORDS}
            tone="light"
          />
        </h2>
        <ol data-steps="" className="flex flex-col pt-4">
          {texts.steps.map((step, index) => (
            <Step key={step.title} step={step} index={index} />
          ))}
        </ol>
      </div>
    </div>
  </section>
)
