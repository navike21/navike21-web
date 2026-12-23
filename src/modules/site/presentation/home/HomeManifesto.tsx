import { Eyebrow, Glow } from '@shared/ui'

import { SITE_CONTAINER } from '../siteLayout'
import { HighlightedText } from './highlight'

export type HomeManifestoTexts = {
  readonly number: string
  readonly title: string
  readonly text: string
}

/** Words in the brand gradient, as in the design. */
const KEY_WORDS = ['personas', 'crezca']

/** 02 · Manifiesto: the words light up as the page scrolls. */
export const HomeManifesto = ({
  texts,
}: {
  readonly texts: HomeManifestoTexts
}) => (
  <section
    data-scene="manifesto"
    className="relative isolate overflow-hidden py-28 md:py-45"
  >
    <Glow color="violet" className="top-64 -left-125 size-[1200px]" />
    <Glow className="-top-75 -right-60 size-[900px]" />
    <div className={`${SITE_CONTAINER} flex flex-col gap-10 md:gap-14`}>
      <Eyebrow>{`${texts.number} — Manifiesto`}</Eyebrow>
      <p className="font-display text-[40px] leading-[1.1] font-light tracking-[-1.5px] md:text-h1 lg:text-title lg:leading-[1.12]">
        <HighlightedText text={texts.title} phrases={KEY_WORDS} byWord />
      </p>
      <p className="max-w-120 self-end text-body text-content-secondary md:text-body-lg">
        {texts.text}
      </p>
    </div>
  </section>
)
