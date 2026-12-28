'use client'

import { gsap } from '@shared/ui'

/*
 * Escenas de Cómo trabajamos. Every scene starts from the finished page, so
 * without JavaScript or with reduced motion everything shows complete.
 */

type Timeline = ReturnType<typeof gsap.timeline>

const all = <T extends Element>(root: ParentNode, selector: string): T[] => [
  ...root.querySelectorAll<T>(selector),
]

/* Lines drawn with pathLength="100" go from hidden (100) to drawn (0). */
const hideLines = (lines: readonly Element[]): void => {
  if (lines.length > 0)
    gsap.set(lines, { strokeDasharray: 100, strokeDashoffset: 100 })
}

/** The dot of Te acompañamos travels the curve; back at its end on cleanup. */
const travelCurve = (
  timeline: Timeline,
  art: ParentNode,
  at: number,
): (() => void) | undefined => {
  const curve = art.querySelector<SVGPathElement>('[data-curve]')
  const dot = art.querySelector<SVGCircleElement>('[data-dot]')
  if (!curve || !dot || typeof curve.getPointAtLength !== 'function')
    return undefined
  const length = curve.getTotalLength()
  const place = (progress: number): void => {
    const point = curve.getPointAtLength(progress * length)
    dot.setAttribute('cx', String(point.x))
    dot.setAttribute('cy', String(point.y))
  }
  const travel = { progress: 0 }
  place(0)
  gsap.set(dot, { autoAlpha: 0 })
  timeline
    .to(dot, { autoAlpha: 1, duration: 0.1 }, at + 0.2)
    .to(
      travel,
      { progress: 1, duration: 1.6, onUpdate: () => place(travel.progress) },
      at + 0.2,
    )
  return () => place(1)
}

/** The cursor of Diseñamos reaches a block, clicks, and the check appears. */
const clickBlock = (timeline: Timeline, art: ParentNode, at: number): void => {
  const cursor = art.querySelector('[data-cursor]')
  const box = art.querySelector('[data-box]')
  const check = art.querySelector('[data-check]')
  if (!cursor || !box || !check) return
  hideLines([check])
  gsap.set(cursor, { x: 120, y: 90, autoAlpha: 0 })
  timeline
    .to(cursor, { autoAlpha: 1, duration: 0.2 }, at + 0.9)
    .to(cursor, { x: 274, y: 224, duration: 0.7 }, '>')
    .to(cursor, { scale: 0.9, transformOrigin: '0% 0%', duration: 0.08 }, '>')
    .to(cursor, { scale: 1, autoAlpha: 0, duration: 0.25 }, '>')
    .from(
      box,
      {
        scale: 0,
        transformOrigin: '50% 50%',
        ease: 'back.out(2)',
        duration: 0.25,
      },
      '<',
    )
    .to(check, { strokeDashoffset: 0, duration: 0.3 }, '>-0.05')
}

/**
 * Dibujo de un paso: the lines trace themselves, the labels fade in, and the
 * extras of each drawing play (bars that fill, a click, a dot on a curve).
 * Returns what puts the drawing back when the scene stops.
 */
export const addStepDrawing = (
  timeline: Timeline,
  art: ParentNode,
  at: number,
): (() => void) | undefined => {
  const lines = all(art, '[data-draw]')
  const fades = all(art, '[data-fade]')
  const bars = all(art, '[data-bar]')
  hideLines(lines)
  if (fades.length > 0) gsap.set(fades, { autoAlpha: 0 })
  if (lines.length > 0)
    timeline.to(lines, { strokeDashoffset: 0, duration: 1, stagger: 0.1 }, at)
  if (fades.length > 0)
    timeline.to(fades, { autoAlpha: 1, duration: 0.4, stagger: 0.1 }, at + 0.4)
  if (bars.length > 0) {
    gsap.set(bars, { scaleX: 0, transformOrigin: '0% 50%' })
    timeline.to(bars, { scaleX: 1, duration: 0.8, stagger: 0.25 }, at + 0.6)
  }
  clickBlock(timeline, art, at)
  return travelCurve(timeline, art, at)
}

const cleanupAll =
  (cleanups: readonly ((() => void) | undefined)[]) => (): void => {
    for (const cleanup of cleanups) cleanup?.()
  }

/**
 * Pasos fijados (wide screens): the steps stay in place while the scroll
 * draws one step after another; the list on the right marks the step in
 * front. The stage gets data-pinned="on" to take that layout.
 */
export const pinSteps = (
  stage: HTMLElement | null,
): (() => void) | undefined => {
  const cards = stage ? all<HTMLElement>(stage, '[data-step-card]') : []
  if (!stage || cards.length < 2) return undefined
  const items = all<HTMLElement>(stage, '[data-step-item]')
  const fillOf = (index: number) =>
    items[index]?.querySelector('[data-step-fill]') ?? []
  stage.dataset['pinned'] = 'on'
  const parts = cards.map((card) => ({
    art: card.querySelector('[data-step-art]'),
    copy: card.querySelector('[data-step-copy]'),
  }))
  for (const part of parts.slice(1)) {
    if (part.art) gsap.set(part.art, { autoAlpha: 0 })
    // Opacity only: the words stay readable for screen readers.
    if (part.copy) gsap.set(part.copy, { opacity: 0 })
  }
  if (items[0]) gsap.set(items[0], { opacity: 1 })
  gsap.set(fillOf(0), { scaleY: 1 })

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => `+=${window.innerHeight * 1.1 * cards.length}`,
      pin: true,
      scrub: 1,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  })
  const cleanups = parts.map(({ art, copy }, index) => {
    const segment = gsap.timeline({ defaults: { ease: 'none' } })
    if (index > 0) {
      const shown = [art, copy].filter((part) => part !== null)
      segment
        .to(items[index] ?? [], { opacity: 1, duration: 0.3 }, 0)
        .to(fillOf(index), { scaleY: 1, duration: 0.3 }, 0)
        .to(shown, { autoAlpha: 1, duration: 0.25 }, 0)
      if (copy)
        segment.from(
          copy.children,
          { yPercent: 30, opacity: 0, duration: 0.45, stagger: 0.08 },
          0,
        )
    }
    const cleanup = art ? addStepDrawing(segment, art, 0.1) : undefined
    segment.to({}, { duration: 0.5 })
    if (index < parts.length - 1) {
      const hidden = [art, copy].filter((part) => part !== null)
      segment
        .to(hidden, { autoAlpha: 0, duration: 0.3 })
        .to(items[index] ?? [], { opacity: 0.5, duration: 0.3 }, '<')
        .to(fillOf(index), { scaleY: 0, duration: 0.3 }, '<')
    }
    timeline.add(segment)
    return cleanup
  })
  return () => {
    cleanupAll(cleanups)()
    delete stage.dataset['pinned']
  }
}

/** Pasos en el teléfono: each step draws itself as it scrolls into view. */
export const drawStepsOnScroll = (
  stage: HTMLElement | null,
): (() => void) | undefined => {
  if (!stage) return undefined
  const cleanups = all<HTMLElement>(stage, '[data-step-card]').map((card) => {
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: card,
        start: 'top 80%',
        end: 'center 40%',
        scrub: true,
      },
    })
    const copy = card.querySelector('[data-step-copy]')
    if (copy)
      timeline.from(
        copy.children,
        { y: 30, opacity: 0, duration: 0.4, stagger: 0.1 },
        0,
      )
    const art = card.querySelector('[data-step-art]')
    return art ? addStepDrawing(timeline, art, 0) : undefined
  })
  return cleanupAll(cleanups)
}

/**
 * Lo que recibes, wide: a line joins the cards as the page scrolls; each
 * card rises on its node and then its check is drawn.
 */
export const joinDeliverables = (root: ParentNode): void => {
  const box = root.querySelector<HTMLElement>('[data-deliverables]')
  if (!box) return
  const line = box.querySelector('[data-deliverables-line]')
  const cards = all<HTMLElement>(box, '[data-deliverable]')
  hideLines([...(line ? [line] : []), ...all(box, '[data-mark-check]')])
  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: box,
      start: 'top 85%',
      end: 'bottom 55%',
      scrub: true,
    },
  })
  if (line) timeline.to(line, { strokeDashoffset: 0, duration: 2 }, 0)
  cards.forEach((card, index) => {
    const at = index * 0.45
    const node = card.querySelector('[data-node]')
    if (node) timeline.from(node, { scale: 0, duration: 0.2 }, at)
    timeline
      .from(card, { y: 40, autoAlpha: 0, duration: 0.5 }, at)
      .to(
        all(card, '[data-mark-check]'),
        { strokeDashoffset: 0, duration: 0.3 },
        at + 0.4,
      )
  })
}

/**
 * Lo que recibes, phone: each card rises on its node, draws its check, and
 * the line on the left grows down to the next card.
 */
export const raiseDeliverables = (root: ParentNode): void => {
  for (const card of all<HTMLElement>(root, '[data-deliverable]')) {
    const checks = all(card, '[data-mark-check]')
    const node = card.querySelector('[data-node]')
    const rail = card.querySelector('[data-rail]')
    hideLines(checks)
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: card,
        start: 'top 88%',
        end: 'top 50%',
        scrub: true,
      },
    })
    if (node) timeline.from(node, { scale: 0, duration: 0.2 }, 0)
    timeline
      .from(card, { y: 40, autoAlpha: 0, duration: 0.5 }, 0)
      .to(checks, { strokeDashoffset: 0, duration: 0.3 })
    if (rail)
      timeline.fromTo(rail, { scaleY: 0 }, { scaleY: 1, duration: 0.4 }, '<')
  }
}

/**
 * Socios, no proveedores: the line on top of each item fills with the
 * gradient from left to right and its text rises behind it.
 */
export const fillPrinciples = (root: ParentNode): void => {
  for (const item of all<HTMLElement>(root, '[data-principle]')) {
    const line = item.querySelector('[data-principle-line]')
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: item,
        start: 'top 88%',
        end: 'top 55%',
        scrub: true,
      },
    })
    if (line) timeline.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1 })
    timeline.from(
      all(item, 'h3, p'),
      { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.15 },
      0.2,
    )
  }
}
