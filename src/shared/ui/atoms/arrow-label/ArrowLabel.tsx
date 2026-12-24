'use client'

import { useRef, type ReactNode } from 'react'

import { gsap, MOTION_OK, useGSAP } from '../../lib'

/* Only where a pointer can hover and motion is welcome: elsewhere the arrow
   stays drawn beside the text. */
const HOVER_MOTION = `${MOTION_OK} and (hover: hover)`

/* Text and arrow move together at an even pace, like a progress bar from 0
   to 100, and both finish at the same moment. */
const DRAW_EASE = 'power1.inOut'
/* Every arrow on the site takes half a second: the shaft draws in the first
   60 %, the head in the rest. */
export const ARROW_SECONDS = 0.5
const SHAFT_SECONDS = ARROW_SECONDS * 0.6
const HEAD_SECONDS = ARROW_SECONDS - SHAFT_SECONDS
/* Strokes measure 100 (pathLength) so they draw from 0 to 100: GSAP rounds
   pixel values to whole numbers, and a 0 to 1 range only jumped. */
const DRAW = { strokeDashoffset: 100 }
const DRAWN = { strokeDashoffset: 0 }

/* An icon-sized arrow, or a long one for display titles. */
const SHAPES = {
  icon: {
    viewBox: '0 0 24 24',
    shaft: 'M5 12H19',
    heads: ['M19 12L13 6', 'M19 12L13 18'],
    strokeWidth: 1.75,
  },
  wide: {
    viewBox: '0 0 48 24',
    shaft: 'M2 12H46',
    heads: ['M46 12L37 3', 'M46 12L37 21'],
    strokeWidth: 2,
  },
} as const

const isVisible = (colour: string) =>
  colour !== 'transparent' && !/rgba?\(.*,\s*0\)$/.test(colour)

/* Buttons centre their content, and so does anything drawn as a box (a
   border or a fill): there the text alone sits centred at rest. A plain
   text link keeps its place and only the arrow draws. */
const looksCentred = (box: HTMLElement): boolean => {
  const style = getComputedStyle(box)
  if (style.justifyContent.includes('center')) return true
  const bordered =
    Number.parseFloat(style.borderTopWidth) > 0 &&
    isVisible(style.borderTopColor)
  const filled =
    isVisible(style.backgroundColor) || style.backgroundImage !== 'none'
  return bordered || filled
}

type ArrowLabelProps = {
  readonly children: ReactNode
  /** Width and height of the icon arrow, in pixels. */
  readonly size?: number
  /** The long arrow sized in em, for a display title. */
  readonly shape?: keyof typeof SHAPES
  /** Classes for the arrow when it needs a size of its own. */
  readonly arrowClassName?: string
}

/**
 * Text followed by an arrow that draws itself when the link or button
 * holding it is hovered or focused, in 0.5 s: the shaft from left to right,
 * then the head out from its tip. Where the content is centred, as in a
 * button, the text alone sits centred at rest and slides left as the arrow
 * draws. Leaving plays it back. Without hover, or with reduced motion, the
 * arrow is simply there.
 */
export const ArrowLabel = ({
  children,
  size = 18,
  shape = 'icon',
  arrowClassName,
}: ArrowLabelProps) => {
  const row = useRef<HTMLSpanElement>(null)
  const geometry = SHAPES[shape]

  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add(HOVER_MOTION, () => {
        const element = row.current
        const arrow = element?.querySelector<SVGSVGElement>('svg')
        const trigger = element?.closest<HTMLElement>('a, button')
        if (!element || !arrow || !trigger) return undefined
        const parent = element.parentElement
        const centred = parent !== null && looksCentred(parent)
        /* Half of the arrow and its gap, so the text alone sits centred. */
        const offset = () =>
          centred
            ? (arrow.getBoundingClientRect().width +
                (Number.parseFloat(getComputedStyle(element).columnGap) || 0)) /
              2
            : 0
        const timeline = gsap
          .timeline({ paused: true })
          .fromTo(
            element,
            { x: offset },
            { x: 0, duration: ARROW_SECONDS, ease: DRAW_EASE },
          )
          .fromTo(
            arrow.querySelectorAll('[data-arrow="shaft"]'),
            DRAW,
            { ...DRAWN, duration: SHAFT_SECONDS, ease: DRAW_EASE },
            0,
          )
          .fromTo(
            arrow.querySelectorAll('[data-arrow="head"]'),
            DRAW,
            { ...DRAWN, duration: HEAD_SECONDS, ease: DRAW_EASE },
            SHAFT_SECONDS,
          )
        const enter = () => {
          if (trigger.matches(':disabled')) return
          /* Sizes change with the screen: measure again when starting from rest. */
          if (timeline.progress() === 0) timeline.invalidate()
          timeline.play()
        }
        const leave = () => {
          timeline.reverse()
        }
        trigger.addEventListener('pointerenter', enter)
        trigger.addEventListener('pointerleave', leave)
        trigger.addEventListener('focus', enter)
        trigger.addEventListener('blur', leave)
        return () => {
          trigger.removeEventListener('pointerenter', enter)
          trigger.removeEventListener('pointerleave', leave)
          trigger.removeEventListener('focus', enter)
          trigger.removeEventListener('blur', leave)
        }
      })
    },
    { scope: row },
  )

  return (
    <span
      ref={row}
      data-arrow-label=""
      className="inline-flex items-center [gap:inherit]"
    >
      {children}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox={geometry.viewBox}
        width={arrowClassName ? undefined : size}
        height={arrowClassName ? undefined : size}
        fill="none"
        stroke="currentColor"
        strokeWidth={geometry.strokeWidth}
        strokeLinecap="round"
        className={`shrink-0 overflow-visible ${arrowClassName ?? ''}`}
      >
        <path
          data-arrow="shaft"
          d={geometry.shaft}
          pathLength={100}
          strokeDasharray="100 200"
        />
        {geometry.heads.map((d) => (
          <path
            key={d}
            data-arrow="head"
            d={d}
            pathLength={100}
            strokeDasharray="100 200"
          />
        ))}
      </svg>
    </span>
  )
}
