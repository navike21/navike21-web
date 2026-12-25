'use client'

import {
  FINE_POINTER,
  gsap,
  MOTION_OK,
  ScrollTrigger,
  useGSAP,
} from '@shared/ui'
import type { ReactNode } from 'react'

import {
  playTitleEntrance,
  revealOnScroll,
  scrollOutHero,
  startSmoothScroll,
} from './scenes'

/** The light motion of a short page: the title rises and the rest comes in. */
export const PageMotion = ({ children }: { readonly children: ReactNode }) => {
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add(MOTION_OK, () => {
      playTitleEntrance()
      revealOnScroll()
      scrollOutHero()
    })
    media.add(`${MOTION_OK} and ${FINE_POINTER}`, startSmoothScroll)
    document.documentElement.classList.remove('intro-pending')
    ScrollTrigger.refresh()
  })

  return children
}
