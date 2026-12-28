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
  NARROW,
  playTitleEntrance,
  revealOnScroll,
  scrollOutHero,
  startSmoothScroll,
  WIDE,
} from '../scroll/scenes'
import {
  drawStepsOnScroll,
  fillPrinciples,
  joinDeliverables,
  pinSteps,
  raiseDeliverables,
} from './processScenes'

/**
 * Escenas de Cómo trabajamos: the cover title rises word by word, the steps
 * draw their line drawings with the scroll (pinned on wide screens), the
 * deliverables join with a line and the principles fill their top line.
 * Nothing moves with reduced motion.
 */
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
      const stage = scope.querySelector<HTMLElement>('[data-steps-stage]')
      media.add(MOTION_OK, () => {
        playTitleEntrance()
        revealOnScroll(scope)
        scrollOutHero(scope)
        fillPrinciples(scope)
      })
      media.add(`${MOTION_OK} and ${WIDE}`, () => {
        joinDeliverables(scope)
        return pinSteps(stage)
      })
      media.add(`${MOTION_OK} and ${NARROW}`, () => {
        raiseDeliverables(scope)
        return drawStepsOnScroll(stage)
      })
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
