'use client'

import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// On phones the address bar comes and goes while scrolling: do not measure
// every scene again each time, it only makes the scroll stutter.
ScrollTrigger.config({ ignoreMobileResize: true })

/** Matches when the person has not asked the system for less motion. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)'

/** Matches a mouse or trackpad, where pointer effects make sense. */
export const FINE_POINTER = '(pointer: fine)'

/** True when animations may run: in a browser, without reduced motion. */
export const motionAllowed = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia(MOTION_OK).matches

export { gsap, ScrollTrigger, useGSAP }
