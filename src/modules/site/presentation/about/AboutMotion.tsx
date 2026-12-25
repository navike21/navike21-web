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
  driftHeroPhoto,
  lightUpWords,
  NARROW,
  parallaxPhoto,
  playHeroEntrance,
  revealOnScroll,
  scrollOutHero,
  startSmoothScroll,
  WIDE,
} from '../scroll/scenes'

/** Scroll scenes of Nosotros; nothing moves with reduced motion. */
export const AboutMotion = ({ children }: { readonly children: ReactNode }) => {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add(MOTION_OK, () => {
        playHeroEntrance()
        driftHeroPhoto()
        lightUpWords('history')
        revealOnScroll()
        scrollOutHero()
      })
      media.add(`${MOTION_OK} and ${WIDE}`, () => parallaxPhoto('origin', 7))
      media.add(`${MOTION_OK} and ${NARROW}`, () => parallaxPhoto('origin', 3))
      media.add(`${MOTION_OK} and ${FINE_POINTER}`, startSmoothScroll)
      document.documentElement.classList.remove('intro-pending')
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
