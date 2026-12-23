'use client'

import {
  FINE_POINTER,
  gsap,
  MOTION_OK,
  ScrollTrigger,
  useGSAP,
} from '@shared/ui'
import Lenis from 'lenis'
import { useRef, type ReactNode } from 'react'

import { laneIndex } from './HorizontalLane'

const WIDE = '(min-width: 1024px)'
const NARROW = '(max-width: 1023.98px)'

/* Curves of the design: "salida suave" and the linear scroll scenes. */
const EASE_OUT = 'expo.out'

/** Light inertia on a mouse or trackpad; phones keep their own scroll. */
const startSmoothScroll = (): (() => void) => {
  const lenis = new Lenis({ anchors: true, lerp: 0.12 })
  lenis.on('scroll', () => ScrollTrigger.update())
  const tick = (seconds: number): void => lenis.raf(seconds * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
  }
}

/** Revelado de portada: slow zoom on the photo, the title rises line by line. */
const playHeroEntrance = (): void => {
  gsap
    .timeline({ defaults: { ease: EASE_OUT } })
    .fromTo(
      '[data-intro="photo"]',
      { opacity: 0, scale: 1.18 },
      { opacity: 1, scale: 1.04, duration: 2.6 },
      0,
    )
    .from(
      '[data-intro="glows"] > *',
      { opacity: 0, scale: 0.6, duration: 2.4, stagger: 0.2 },
      0.1,
    )
    .from('[data-intro="eyebrow"]', { opacity: 0, y: 14, duration: 1 }, 0.4)
    .from(
      '[data-intro="word"]',
      { yPercent: 110, opacity: 0, duration: 1.3, stagger: 0.06 },
      0.5,
    )
    .from(
      '[data-intro="lead"]',
      { opacity: 0, y: 20, duration: 1.1, stagger: 0.12 },
      0.95,
    )
    .from('[data-intro="footer"]', { opacity: 0, duration: 1.2 }, 1.3)
}

/** The hero photo drifts down a little as the page moves on. */
const driftHeroPhoto = (): void => {
  gsap.to('[data-intro="photo"]', {
    yPercent: 12,
    ease: 'none',
    scrollTrigger: {
      trigger: '[data-scene="hero"]',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  })
}

/** Texto que se enciende: the manifesto words go from dim to bright. */
const lightUpManifesto = (): void => {
  gsap.fromTo(
    '[data-scene="manifesto"] [data-word]',
    { opacity: 0.16 },
    {
      opacity: 1,
      ease: 'none',
      stagger: 0.1,
      scrollTrigger: {
        trigger: '[data-scene="manifesto"] [data-word]',
        start: 'top 85%',
        end: () => `+=${window.innerHeight * 0.6}`,
        scrub: true,
      },
    },
  )
}

/** Capítulo fijado: the photo stays and the steps take turns. */
const pinProcessChapter = (scope: HTMLElement): (() => void) | undefined => {
  const section = scope.querySelector<HTMLElement>('[data-scene="process"]')
  const steps = [
    ...(section?.querySelectorAll<HTMLElement>('[data-step]') ?? []),
  ]
  if (!section || steps.length < 2) return undefined
  const show = (active: number): void => {
    steps.forEach((step, index) => {
      step.dataset['state'] = index === active ? 'active' : 'idle'
    })
  }
  show(0)
  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => `+=${window.innerHeight * 0.5 * steps.length}`,
    pin: true,
    onUpdate: (self) => show(laneIndex(self.progress, steps.length)),
  })
  return () => {
    steps.forEach((step) => {
      delete step.dataset['state']
    })
  }
}

/** Parallax suave: the story photo moves slower than the page. */
const parallaxStory = (shift: number): void => {
  gsap.fromTo(
    '[data-scene="story"] [data-parallax]',
    { yPercent: -shift },
    {
      yPercent: shift,
      ease: 'none',
      scrollTrigger: {
        trigger: '[data-scene="story"]',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    },
  )
}

/** Cards, figures and titles rise softly the first time they come in. */
const revealOnEnter = (): void => {
  gsap.set('[data-reveal]', { opacity: 0, y: 40 })
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (items) =>
      gsap.to(items, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: EASE_OUT,
        stagger: 0.1,
        overwrite: true,
      }),
  })
}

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
        lightUpManifesto()
        revealOnEnter()
        growProjects()
      })
      media.add(`${MOTION_OK} and ${WIDE}`, () => {
        parallaxStory(7)
        return pinProcessChapter(scope)
      })
      media.add(`${MOTION_OK} and ${NARROW}`, () => parallaxStory(3))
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
