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

/* Where a scroll entrance starts and where it is complete. */
const REVEAL_START = 'top 94%'
const REVEAL_END = 'top 62%'
/* Lag behind the scroll, in seconds: smooth without feeling late. */
const REVEAL_SCRUB = 0.6
/* Photos open from a framed inset to their full size. */
const CLIP_FROM = 'inset(12% 8% 12% 8% round 24px)'
const CLIP_TO = 'inset(0% 0% 0% 0% round 24px)'

type RevealKind = 'image' | 'text'

const revealKind = (item: HTMLElement, fallback: RevealKind): RevealKind =>
  (item.dataset['reveal'] ?? item.parentElement?.dataset['revealItems']) ===
  'image'
    ? 'image'
    : fallback

/**
 * One entrance tied to the scroll: it plays forward as the element comes up
 * and backwards as it goes back down. `delay` pushes the start a little
 * further, so items in one row do not move as a block.
 */
const revealWithScroll = (
  item: HTMLElement,
  kind: RevealKind,
  delay = 0,
): void => {
  const [from, to] =
    kind === 'image'
      ? [{ clipPath: CLIP_FROM }, { clipPath: CLIP_TO }]
      : [
          { autoAlpha: 0, y: 48 },
          { autoAlpha: 1, y: 0 },
        ]
  gsap.fromTo(item, from, {
    ...to,
    ease: 'none',
    scrollTrigger: {
      trigger: item,
      start: delay === 0 ? REVEAL_START : `top+=${delay} 94%`,
      end: delay === 0 ? REVEAL_END : `top+=${delay} 62%`,
      scrub: REVEAL_SCRUB,
    },
  })
}

/* Items side by side start one after another, this far apart. */
const ROW_STEP = 56

/** Each item's place in its row: 0 for the first, 1 for the next one… */
const placesInRow = (items: readonly HTMLElement[]): number[] => {
  let rowTop = Number.NaN
  let place = 0
  return items.map((item) => {
    const top = Math.round(item.getBoundingClientRect().top)
    place = Math.abs(top - rowTop) <= 4 ? place + 1 : 0
    if (place === 0) rowTop = top
    return place
  })
}

/**
 * Textos y elementos con el scroll: every [data-reveal] rises in (or opens,
 * with data-reveal="image") as it scrolls into view, and goes back when the
 * page scrolls up. The children of a [data-reveal-items] list do the same one
 * after another.
 */
export const revealOnScroll = (root: ParentNode = document): void => {
  for (const item of root.querySelectorAll<HTMLElement>('[data-reveal]'))
    revealWithScroll(item, revealKind(item, 'text'))
  for (const list of root.querySelectorAll<HTMLElement>(
    '[data-reveal-items]',
  )) {
    const items = [...list.children].filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    )
    const places = placesInRow(items)
    items.forEach((item, index) => {
      revealWithScroll(
        item,
        revealKind(item, 'text'),
        (places[index] ?? 0) * ROW_STEP,
      )
    })
  }
}

/**
 * La portada se va con el scroll: the hero's text drifts up and dims as the
 * page moves on, and comes back when it scrolls up to the top.
 */
export const scrollOutHero = (root: ParentNode = document): void => {
  for (const text of root.querySelectorAll<HTMLElement>('[data-hero-text]')) {
    gsap.to(text, {
      y: () => -window.innerHeight * 0.12,
      autoAlpha: 0.15,
      ease: 'none',
      scrollTrigger: {
        trigger: text.closest('section') ?? text,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        invalidateOnRefresh: true,
      },
    })
  }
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
