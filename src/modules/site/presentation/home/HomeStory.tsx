import { ArrowLabel, buttonStyles, Eyebrow } from '@shared/ui'
import Image from 'next/image'
import Link from 'next/link'

import { LightUpWords } from '../scroll/LightUpWords'
import { SITE_CONTAINER } from '../siteLayout'
import { HighlightedText } from './highlight'
import costaVerde from './images/historia-costa-verde-lima.jpg'

export type HomeStoryTexts = {
  readonly number: string
  readonly title: string
  readonly text: string
}

/** "Nacimos en Chiclayo. Crecimos en Lima." → the second sentence in gradient. */
export const splitStoryTitle = (
  title: string,
): { readonly first: string; readonly rest: string } => {
  const end = title.indexOf('. ')
  return end < 0
    ? { first: title, rest: '' }
    : { first: title.slice(0, end + 1), rest: title.slice(end + 2) }
}

/** 07 · Nuestra historia: the Costa Verde at dusk, moving slower than the page. */
export const HomeStory = ({ texts }: { readonly texts: HomeStoryTexts }) => {
  const title = splitStoryTitle(texts.title)
  return (
    <section
      data-scene="story"
      className="relative isolate flex min-h-[720px] items-center overflow-hidden py-24 md:min-h-[860px]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -inset-y-[8%] -z-10"
      >
        <Image
          data-parallax=""
          src={costaVerde}
          alt=""
          placeholder="blur"
          sizes="100vw"
          className="size-full object-cover object-[35%_center]"
        />
      </div>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-65 bg-linear-to-b from-night-950 to-night-950/0"
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-105 bg-linear-to-b from-night-950/0 to-night-950/95"
      />
      <div className={SITE_CONTAINER}>
        <div
          data-reveal=""
          className="flex max-w-154 flex-col gap-6 rounded-card border border-line-strong bg-night-950/45 p-8 backdrop-blur-xl md:p-12"
        >
          <Eyebrow>{`${texts.number} — Nuestra historia`}</Eyebrow>
          <h2 className="font-display text-[36px] leading-[1.1] font-light tracking-[-1px] md:text-h2">
            <LightUpWords>
              <HighlightedText text={title.first} phrases={[]} byWord />
              {title.rest === '' ? null : (
                <>
                  <br />
                  <HighlightedText
                    text={title.rest}
                    phrases={[title.rest]}
                    byWord
                  />
                </>
              )}
            </LightUpWords>
          </h2>
          <p className="text-body text-content-secondary md:text-body-lg">
            {texts.text}
          </p>
          <Link
            href="/nosotros"
            className={`${buttonStyles({ variant: 'secondary', size: 'lg' })} mt-2 self-start bg-white/4`}
          >
            <ArrowLabel size={20}>Conócenos</ArrowLabel>
          </Link>
        </div>
      </div>
    </section>
  )
}
