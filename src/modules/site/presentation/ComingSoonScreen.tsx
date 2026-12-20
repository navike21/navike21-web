import { Eyebrow } from '@shared/ui'
import { getImageProps } from 'next/image'
import { connection } from 'next/server'
import type { ReactNode } from 'react'

import { LAUNCH_AT } from '../domain/launch'
import { Countdown } from './Countdown'
import { StatusFrame } from './StatusFrame'

const PHOTO_ALT = ''

/** 2K photo, landscape on wide screens and portrait on phones. */
const ComingSoonPhoto = () => {
  const common = { alt: PHOTO_ALT, quality: 80, priority: true, sizes: '100vw' }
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
      <picture>
        <source media="(min-width: 768px)" srcSet={desktop} />
        <source srcSet={mobile} />
        {/* oxlint-disable-next-line nextjs/no-img-element -- art direction needs a plain img inside picture */}
        <img
          {...image}
          alt={PHOTO_ALT}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
      </picture>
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

type ComingSoonScreenProps = {
  /** The waitlist form; it lives in the subscribers module. */
  readonly children: ReactNode
}

/** Home page until the launch: countdown and the waitlist form. */
export const ComingSoonScreen = async ({ children }: ComingSoonScreenProps) => {
  await connection()
  return (
    <StatusFrame withContactButton background={<ComingSoonPhoto />}>
      <Eyebrow>Nueva web en camino</Eyebrow>
      <h1 className="font-display text-[38px] leading-[1.08] font-light tracking-[-1px] md:text-[80px] md:leading-[0.98] md:tracking-[-4px]">
        <span className="text-gradient-luminous">Estamos construyendo</span> la
        nueva navike21.
      </h1>
      <p className="max-w-150 text-body text-content-secondary md:text-body-lg">
        Software, web y apps a medida para pymes y emprendedores. Abrimos el
        lunes 1 de marzo de 2027.
      </p>
      <Countdown target={LAUNCH_AT.toISOString()} startedAt={Date.now()} />
      {children}
    </StatusFrame>
  )
}
