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
  pinChapter,
  playHeroEntrance,
  revealOnScroll,
  scrollOutHero,
  startSmoothScroll,
  WIDE,
} from '../scroll/scenes'

/** The featured project grows into place as it comes up. */
const growProjects = (): void => {
  gsap.fromTo(
    '[data-grow]',
    { scale: 0.9, opacity: 0.4 },
    {
      scale: 1,
      opacity: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: '[data-grow]',
        start: 'top bottom',
        end: 'top 35%',
        scrub: true,
      },
    },
  )
}

type HomeMotionProps = {
  readonly children: ReactNode
}

/**
 * Every scroll scene of Inicio. With reduced motion nothing moves and every
 * part shows as it is.
 */
export const HomeMotion = ({ children }: HomeMotionProps) => {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const scope = root.current
      if (!scope) return
      const media = gsap.matchMedia()
      media.add(MOTION_OK, () => {
        playHeroEntrance()
        driftHeroPhoto()
        lightUpWords('manifesto')
        revealOnScroll()
        scrollOutHero()
        growProjects()
      })
      media.add(`${MOTION_OK} and ${WIDE}`, () => {
        parallaxPhoto('story', 7)
        return pinChapter(
          scope.querySelector<HTMLElement>('[data-scene="process"]'),
        )
      })
      media.add(`${MOTION_OK} and ${NARROW}`, () => parallaxPhoto('story', 3))
      media.add(`${MOTION_OK} and ${FINE_POINTER}`, startSmoothScroll)
      // The entrance now holds the hero hidden: let the CSS let go.
      document.documentElement.classList.remove('intro-pending')
      // The card lanes set up their own pins first: put every scene back in
      // page order before measuring.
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
