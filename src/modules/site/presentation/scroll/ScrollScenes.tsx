'use client'

import {
  FINE_POINTER,
  gsap,
  MOTION_OK,
  ScrollTrigger,
  useGSAP,
} from '@shared/ui'
import { useRef, type ReactNode } from 'react'

import { revealOnScroll, scrollOutHero, startSmoothScroll } from './scenes'

/**
 * Scroll scenes of a page with no scenes of its own (Proyectos, a case,
 * Servicios, a service): the hero leaves with the scroll and everything
 * marked with data-reveal comes in with it. Nothing moves with reduced motion.
 */
export const ScrollScenes = ({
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
        revealOnScroll(scope)
        scrollOutHero(scope)
      })
      media.add(`${MOTION_OK} and ${FINE_POINTER}`, startSmoothScroll)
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
