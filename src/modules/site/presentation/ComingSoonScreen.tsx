import { loadPublicSiteSettings } from '@modules/settings'
import { Eyebrow } from '@shared/ui'
import { getImageProps } from 'next/image'
import { connection } from 'next/server'
import type { ReactNode } from 'react'

import { LAUNCH_AT } from '../domain/launch'
import {
  COUNTDOWN_INTRO_DELAY,
  ComingSoonMotion,
  INTRO_PENDING_SCRIPT,
} from './ComingSoonMotion'
import { Countdown } from './Countdown'
import { StatusFrame } from './StatusFrame'

const PHOTO_ALT = ''

/** 2K photo, landscape on wide screens and portrait on phones. */
const ComingSoonPhoto = () => {
  const common = { alt: PHOTO_ALT, quality: 90, priority: true, sizes: '100vw' }
  const {
    props: { srcSet: desktop },
  } = getImageProps({
    ...common,
    src: '/images/status/coming-soon-desktop.jpg',
    width: 2720,
    height: 1536,
  })
  const {
    props: { srcSet: mobile, ...image },
  } = getImageProps({
    ...common,
    src: '/images/status/coming-soon-mobile.jpg',
    width: 1536,
    height: 2720,
  })
  return (
    <>
      <div
        data-intro="photo"
        className="absolute inset-0 -z-20 overflow-hidden"
      >
        <picture>
          <source media="(min-width: 768px)" srcSet={desktop} />
          <source srcSet={mobile} />
          {/* oxlint-disable-next-line nextjs/no-img-element -- art direction needs a plain img inside picture */}
          <img
            {...image}
            alt={PHOTO_ALT}
            className="absolute inset-0 size-full object-cover"
          />
        </picture>
      </div>
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-night-950/80 md:bg-night-950/74"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[radial-gradient(50%_50%_at_50%_50%,rgb(11_16_32/0.75),transparent),linear-gradient(180deg,rgb(11_16_32/0.2),transparent_60%,rgb(11_16_32/0.9))]"
      />
    </>
  )
}

/** The title, split in words so they can rise one after the other. */
const TITLE_WORDS: readonly { text: string; tone?: string }[] = [
  // The brand gradient, cut in two so each word keeps its part of it.
  { text: 'Estamos', tone: 'bg-[linear-gradient(90deg,#4ae1ff,#60b8ff)]' },
  { text: 'construyendo', tone: 'bg-[linear-gradient(90deg,#60b8ff,#8573ff)]' },
  { text: 'la' },
  { text: 'nueva' },
  { text: 'navike21.' },
]

const Title = () => (
  <h1 className="font-display text-[38px] leading-[1.08] font-light tracking-[-1px] md:text-[80px] md:leading-[0.98] md:tracking-[-4px]">
    {TITLE_WORDS.map((word, index) => (
      <span key={word.text}>
        {index > 0 ? ' ' : null}
        <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-top">
          <span
            data-intro="word"
            className={
              word.tone
                ? `inline-block bg-clip-text text-transparent ${word.tone}`
                : 'inline-block'
            }
          >
            {word.text}
          </span>
        </span>
      </span>
    ))}
  </h1>
)

type ComingSoonScreenProps = {
  /** The waitlist form; it lives in the subscribers module. */
  readonly children: ReactNode
}

/** Home page until the launch: countdown and the waitlist form. */
export const ComingSoonScreen = async ({ children }: ComingSoonScreenProps) => {
  await connection()
  const contact = await loadPublicSiteSettings()
  return (
    <ComingSoonMotion>
      {/* oxlint-disable-next-line react/no-danger -- fixed inline script, no user input */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_PENDING_SCRIPT }} />
      <StatusFrame
        contact={contact}
        withContactButton
        background={<ComingSoonPhoto />}
      >
        <div data-intro="eyebrow">
          <Eyebrow>Nueva web en camino</Eyebrow>
        </div>
        <Title />
        <p
          data-intro="lead"
          className="max-w-150 text-body text-content-secondary md:text-body-lg"
        >
          Software, web y apps a medida para pymes y emprendedores. Abrimos el
          viernes 1 de enero de 2027.
        </p>
        <Countdown
          target={LAUNCH_AT.toISOString()}
          startedAt={Date.now()}
          animated
          introDelay={COUNTDOWN_INTRO_DELAY}
        />
        <div data-intro="form" className="flex w-full flex-col items-center">
          {children}
        </div>
      </StatusFrame>
    </ComingSoonMotion>
  )
}
