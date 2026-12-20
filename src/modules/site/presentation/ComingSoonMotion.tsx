'use client'

import { FINE_POINTER, gsap, MOTION_OK, useGSAP } from '@shared/ui'
import { useRef, type ReactNode } from 'react'

/** When the countdown starts counting up, in seconds after the page opens. */
export const COUNTDOWN_INTRO_DELAY = 1.1

/**
 * Hides the page parts until the entrance starts. Runs while the HTML is
 * read, before the first paint, and only when motion is allowed.
 */
export const INTRO_PENDING_SCRIPT = `matchMedia('${MOTION_OK}').matches&&document.documentElement.classList.add('intro-pending')`

const PHOTO = '[data-intro="photo"]'
const GLOWS = '[data-intro="glows"]'
const PHOTO_REST_SCALE = 1.05
const PHOTO_SHIFT_PX = 14
const GLOW_SHIFT_PX = 48
const TIMER_TILT_DEG = 6

/** Builds the entrance: photo, light, title word by word, then the rest. */
const playEntrance = (): void => {
  gsap
    .timeline({ defaults: { ease: 'expo.out' } })
    .fromTo(
      PHOTO,
      { opacity: 0, scale: 1.22 },
      { opacity: 1, scale: PHOTO_REST_SCALE, duration: 2.8 },
      0,
    )
    .from(
      `${GLOWS} > *`,
      { opacity: 0, scale: 0.5, duration: 2.6, stagger: 0.2 },
      0.1,
    )
    .from('[data-intro="header"]', { opacity: 0, y: -24, duration: 1.2 }, 0.35)
    .from('[data-intro="eyebrow"]', { opacity: 0, y: 14, duration: 1 }, 0.5)
    .from(
      '[data-intro="eyebrow"] [aria-hidden]',
      { scaleX: 0, transformOrigin: '0% 50%', duration: 1.1 },
      0.6,
    )
    .from(
      '[data-intro="word"]',
      {
        opacity: 0,
        yPercent: 110,
        rotate: 5,
        filter: 'blur(12px)',
        duration: 1.4,
        stagger: 0.08,
      },
      0.6,
    )
    .from(
      '[data-intro="lead"]',
      { opacity: 0, y: 18, filter: 'blur(6px)', duration: 1.2 },
      0.95,
    )
    .from(
      '[data-intro="card"]',
      {
        opacity: 0,
        y: 70,
        rotationX: -80,
        transformOrigin: '50% 100%',
        duration: 1.5,
        stagger: 0.1,
      },
      COUNTDOWN_INTRO_DELAY - 0.05,
    )
    .from(
      '[data-intro="colon"]',
      { opacity: 0, scale: 0.3, duration: 0.9, stagger: 0.1 },
      1.35,
    )
    .from('[data-intro="form"]', { opacity: 0, y: 24, duration: 1.2 }, 1.5)
    .from('[data-intro="footer"]', { opacity: 0, duration: 1.4 }, 1.7)
}

/** The lights breathe slowly once the page is in. */
const playAmbience = (): void => {
  // The photo stays still on purpose: scaling it forever keeps the browser
  // drawing it from a low resolution copy, which looks pixelated on phones.
  gsap.to(`${GLOWS} > *`, {
    scale: 1.15,
    opacity: 0.75,
    duration: 7,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
    stagger: 2.5,
    delay: 3,
  })
}

/** Photo, lights and countdown follow the mouse with some depth. */
const followPointer = (root: HTMLElement): (() => void) => {
  const timer = root.querySelector('[role="timer"]')
  const move = {
    photoX: gsap.quickTo(PHOTO, 'x', { duration: 1.4, ease: 'power3' }),
    photoY: gsap.quickTo(PHOTO, 'y', { duration: 1.4, ease: 'power3' }),
    glowsX: gsap.quickTo(GLOWS, 'x', { duration: 2, ease: 'power3' }),
    glowsY: gsap.quickTo(GLOWS, 'y', { duration: 2, ease: 'power3' }),
  }
  if (timer) gsap.set(timer, { transformPerspective: 1200 })
  const tiltX = timer
    ? gsap.quickTo(timer, 'rotationX', { duration: 1.2, ease: 'power3' })
    : null
  const tiltY = timer
    ? gsap.quickTo(timer, 'rotationY', { duration: 1.2, ease: 'power3' })
    : null

  const onMove = (event: PointerEvent): void => {
    // -0.5 at the left or top edge, 0.5 at the right or bottom edge.
    const x = event.clientX / window.innerWidth - 0.5
    const y = event.clientY / window.innerHeight - 0.5
    move.photoX(-x * PHOTO_SHIFT_PX * 2)
    move.photoY(-y * PHOTO_SHIFT_PX * 2)
    move.glowsX(x * GLOW_SHIFT_PX * 2)
    move.glowsY(y * GLOW_SHIFT_PX * 2)
    tiltX?.(-y * TIMER_TILT_DEG * 2)
    tiltY?.(x * TIMER_TILT_DEG * 2)
  }
  window.addEventListener('pointermove', onMove)
  return () => window.removeEventListener('pointermove', onMove)
}

type ComingSoonMotionProps = {
  readonly children: ReactNode
}

/** Entrance and living motion of the coming soon page. */
export const ComingSoonMotion = ({ children }: ComingSoonMotionProps) => {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add(MOTION_OK, () => {
        playEntrance()
        playAmbience()
      })
      media.add(`${MOTION_OK} and ${FINE_POINTER}`, () => {
        const element = root.current
        return element ? followPointer(element) : undefined
      })
      // The entrance now holds every part hidden: let the CSS let go.
      document.documentElement.classList.remove('intro-pending')
    },
    { scope: root },
  )

  return (
    <div ref={root} className="contents">
      {children}
    </div>
  )
}
