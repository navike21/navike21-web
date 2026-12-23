import { ArrowRightIcon, buttonStyles, Eyebrow, Glow } from '@shared/ui'
import type { Route } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { CONTACT_ANCHOR, SITE_CONTAINER } from '../siteLayout'
import portada from './images/portada-estudio-de-noche.jpg'

export type HomeHeroTexts = {
  readonly eyebrow: string
  readonly title: {
    readonly before: string
    readonly word: string
    readonly after: string
  }
  readonly text: string
  readonly cta: { readonly label: string; readonly href: Route | `#${string}` }
}

const SECONDARY = `${buttonStyles({ variant: 'secondary', size: 'lg' })} bg-white/4`

/** Each word sits in a mask, so it can rise into place line by line. */
const RisingWords = ({
  text,
  className,
}: {
  readonly text: string
  readonly className?: string
}) =>
  text
    .split(/\s+/)
    .filter((word) => word !== '')
    .map((word, index) => (
      // oxlint-disable-next-line react/no-array-index-key -- the order of words is the identity
      <span key={index} className="inline-block overflow-hidden pb-[0.12em]">
        <span data-intro="word" className={`inline-block ${className ?? ''}`}>
          {word}
        </span>
      </span>
    ))
    .flatMap((node, index) => (index === 0 ? [node] : [' ', node]))

/** 01 · Portada: the photo of the night studio and the main promise. */
export const HomeHero = ({ texts }: { readonly texts: HomeHeroTexts }) => (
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
        className="size-full object-cover object-[70%_center]"
      />
      <span className="absolute inset-0 bg-linear-to-r from-night-950/96 via-night-950/70 via-45% to-night-950/5 max-md:bg-night-950/70" />
      <span className="absolute inset-x-0 bottom-0 h-60 bg-linear-to-b from-night-950/0 to-night-950/95" />
    </div>
    <div data-intro="glows" aria-hidden="true" className="-z-10">
      <Glow className="-top-96 -left-104 size-[1100px]" />
      <Glow color="violet" className="-top-40 left-40 size-[700px]" />
    </div>
    <div
      className={`${SITE_CONTAINER} flex flex-1 flex-col justify-center gap-7 pt-32 pb-16 md:gap-8 md:pt-40`}
    >
      <div data-intro="eyebrow">
        <Eyebrow>{texts.eyebrow}</Eyebrow>
      </div>
      <h1 className="max-w-300 font-display text-[44px] leading-[1.06] font-light tracking-[-1.5px] sm:text-h1 lg:text-[112px] lg:leading-[1.08] lg:tracking-[-4px]">
        <RisingWords text={texts.title.before} />
        {/\s$/.test(texts.title.before) ? ' ' : null}
        <RisingWords
          text={texts.title.word}
          className="text-gradient-luminous"
        />
        {/^\s/.test(texts.title.after) ? ' ' : null}
        <RisingWords text={texts.title.after} />
      </h1>
      <p
        data-intro="lead"
        className="max-w-140 text-body text-content-secondary md:text-body-lg"
      >
        {texts.text}
      </p>
      <div
        data-intro="lead"
        className="flex flex-col gap-3 pt-2 sm:flex-row sm:gap-4"
      >
        <a href={`#${CONTACT_ANCHOR}`} className={buttonStyles({ size: 'lg' })}>
          Conversemos
          <ArrowRightIcon width={20} height={20} />
        </a>
        {texts.cta.href.startsWith('#') ? (
          <a href={texts.cta.href} className={SECONDARY}>
            {texts.cta.label}
          </a>
        ) : (
          <Link href={texts.cta.href} className={SECONDARY}>
            {texts.cta.label}
          </Link>
        )}
      </div>
    </div>
    <div data-intro="footer" className={SITE_CONTAINER}>
      <div className="flex items-center justify-between gap-6 border-t border-line-strong/60 py-6 font-mono text-label text-content-tertiary">
        <span>Desliza para conocernos</span>
        <span className="max-sm:hidden">Chiclayo · Lima · Perú</span>
      </div>
    </div>
  </section>
)
