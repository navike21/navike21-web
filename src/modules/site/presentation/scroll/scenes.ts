'use client'

import { gsap, ScrollTrigger } from '@shared/ui'
import Lenis from 'lenis'

import { laneIndex } from '../home/HorizontalLane'

/** Scenes shared by the public pages: smooth scroll, reveals and pinned chapters. */

export const WIDE = '(min-width: 1024px)'
export const NARROW = '(max-width: 1023.98px)'

/* Curve of the design: "salida suave". */
const EASE_OUT = 'expo.out'

/** Light inertia on a mouse or trackpad; phones keep their own scroll. */
export const startSmoothScroll = (): (() => void) => {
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

/** The title rises word by word and the lead follows. */
export const playTitleEntrance = (): void => {
  gsap
    .timeline({ defaults: { ease: EASE_OUT } })
    .from('[data-intro="eyebrow"]', { opacity: 0, y: 14, duration: 1 }, 0.2)
    .from(
      '[data-intro="word"]',
      { yPercent: 110, opacity: 0, duration: 1.3, stagger: 0.06 },
      0.3,
    )
    .from(
      '[data-intro="lead"]',
      { opacity: 0, y: 20, duration: 1.1, stagger: 0.12 },
      0.8,
    )
}

/** Revelado de portada: slow zoom on the photo, the title rises line by line. */
export const playHeroEntrance = (): void => {
  const timeline = gsap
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
  if (document.querySelector('[data-intro="footer"]'))
    timeline.from('[data-intro="footer"]', { opacity: 0, duration: 1.2 }, 1.3)
}

/** The hero photo drifts down a little as the page moves on. */
export const driftHeroPhoto = (): void => {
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

/** Texto que se enciende: the words of a scene go from dim to bright. */
export const lightUpWords = (scene: string): void => {
  const words = `[data-scene="${scene}"] [data-word]`
  gsap.fromTo(
    words,
    { opacity: 0.16 },
    {
      opacity: 1,
      ease: 'none',
      stagger: 0.1,
      scrollTrigger: {
        trigger: words,
        start: 'top 85%',
        end: () => `+=${window.innerHeight * 0.6}`,
        scrub: true,
      },
    },
  )
}

/** Parallax suave: the photo of a scene moves slower than the page. */
export const parallaxPhoto = (scene: string, shift: number): void => {
  gsap.fromTo(
    `[data-scene="${scene}"] [data-parallax]`,
    { yPercent: -shift },
    {
      yPercent: shift,
      ease: 'none',
      scrollTrigger: {
        trigger: `[data-scene="${scene}"]`,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    },
  )
}

/** Cards, figures and titles rise softly the first time they come in. */
export const revealOnEnter = (): void => {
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

/**
 * Capítulo fijado: the section stays while its steps take turns. Every
 * [data-step] and [data-panel] inside gets data-state active or idle, and the
 * section gets data-chapter="on" (and data-panels="on" when it has panels) so
 * the page can show what only makes sense with the chapter running.
 */
export const pinChapter = (
  section: HTMLElement | null,
): (() => void) | undefined => {
  const steps = [
    ...(section?.querySelectorAll<HTMLElement>('[data-step]') ?? []),
  ]
  if (!section || steps.length < 2) return undefined
  const panels = [...section.querySelectorAll<HTMLElement>('[data-panel]')]
  const show = (active: number): void => {
    for (const group of [steps, panels])
      group.forEach((item, index) => {
        item.dataset['state'] = index === active ? 'active' : 'idle'
      })
  }
  section.dataset['chapter'] = 'on'
  if (panels.length > 0) section.dataset['panels'] = 'on'
  show(0)
  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: () => `+=${window.innerHeight * 0.5 * steps.length}`,
    pin: true,
    onUpdate: (self) => show(laneIndex(self.progress, steps.length)),
  })
  return () => {
    delete section.dataset['chapter']
    delete section.dataset['panels']
    for (const item of [...steps, ...panels]) delete item.dataset['state']
  }
}
