'use client'

import {
  FINE_POINTER,
  gsap,
  MOTION_OK,
  ScrollTrigger,
  useGSAP,
} from '@shared/ui'
import { useRef, type ReactNode } from 'react'

import {
  pinChapter,
  playTitleEntrance,
  revealOnScroll,
  scrollOutHero,
  startSmoothScroll,
  WIDE,
} from '../scroll/scenes'

/** Scroll scenes of Cómo trabajamos; nothing moves with reduced motion. */
export const ProcessMotion = ({
  children,
}: {
  readonly children: ReactNode
}) => {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const scope = root.current
      if (!scope) return
      const media = gsap.matchMedia()
      media.add(MOTION_OK, () => {
        playTitleEntrance()
        revealOnScroll()
        scrollOutHero()
      })
      media.add(`${MOTION_OK} and ${WIDE}`, () =>
        pinChapter(scope.querySelector<HTMLElement>('[data-scene="steps"]')),
      )
      media.add(`${MOTION_OK} and ${FINE_POINTER}`, startSmoothScroll)
      document.documentElement.classList.remove('intro-pending')
      // The titles below set up their scenes first: put every scene back in
      // page order, after the pinned steps, before measuring.
      ScrollTrigger.sort()
      ScrollTrigger.refresh()
    },
    { scope: root },
  )

  return (
    <div ref={root} className="contents">
      {children}
    </div>
  )
}
