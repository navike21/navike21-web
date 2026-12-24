'use client'

import { Eyebrow, gsap, MOTION_OK, useGSAP } from '@shared/ui'
import type { Route } from 'next'
import Link from 'next/link'
import { useRef, type ReactNode } from 'react'

/* Only where a pointer can hover and motion is welcome: elsewhere the arrow
   stays drawn beside the title. */
const HOVER_MOTION = `${MOTION_OK} and (hover: hover)`

/* Same curve as the rest of the site, "salida suave": quick start that slows
   to a stop, like cubic-bezier(0.16, 1, 0.3, 1) in CSS. */
const EASE_OUT = 'expo.out'

/* The strokes grow at an even pace, like a progress bar from 0 to 100,
   so the eye sees them travel left to right; expo.out would show them
   almost whole in the first frames. */
const DRAW_EASE = 'power1.inOut'

/* Strokes measure 100 (pathLength) so they draw from 0 to 100: GSAP rounds
   pixel values to whole numbers, and a 0 to 1 range only jumped. */
const DRAW = { strokeDashoffset: 100 }
const DRAWN = { strokeDashoffset: 0 }

type NextCaseLinkProps = {
  readonly href: Route<`/proyectos/${string}`>
  readonly title: string
  /** The blurred cover and its veils, drawn behind the title. */
  readonly children: ReactNode
}

/**
 * "Siguiente caso": at rest only the project's name shows. On hover or focus
 * the name slides left while the arrow draws on its right in half a second:
 * the shaft from left to right, then the head out from the tip. Leaving
 * plays it back.
 */
export const NextCaseLink = ({ href, title, children }: NextCaseLinkProps) => {
  const scope = useRef<HTMLAnchorElement>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)

  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add(HOVER_MOTION, () => {
        const row =
          scope.current?.querySelector<HTMLElement>('[data-next="row"]')
        const arrow = scope.current?.querySelector<SVGSVGElement>(
          '[data-next="arrow"]',
        )
        if (!row || !arrow) return undefined
        /* Half of the arrow and its gap, so the name alone sits centred. */
        const offset = () =>
          (arrow.getBoundingClientRect().width +
            Number.parseFloat(getComputedStyle(arrow).marginLeft)) /
          2
        timeline.current = gsap
          .timeline({ paused: true })
          .fromTo(row, { x: offset }, { x: 0, duration: 0.5, ease: EASE_OUT })
          .fromTo(
            '[data-next="shaft"]',
            DRAW,
            { ...DRAWN, duration: 0.3, ease: DRAW_EASE },
            0,
          )
          .fromTo(
            '[data-next="head"]',
            DRAW,
            { ...DRAWN, duration: 0.2, ease: DRAW_EASE },
            0.3,
          )
        return () => {
          timeline.current = null
        }
      })
    },
    { scope },
  )

  const handleEnter = () => {
    const current = timeline.current
    if (!current) return
    /* Sizes change with the screen: measure again when starting from rest. */
    if (current.progress() === 0) current.invalidate()
    current.play()
  }

  const handleLeave = () => {
    timeline.current?.reverse()
  }

  return (
    <Link
      ref={scope}
      href={href}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      className="group relative isolate flex h-105 items-center justify-center overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-cyan-300 md:h-140"
    >
      {children}
      <span className="flex flex-col items-center gap-5 px-6 text-center">
        <Eyebrow>Siguiente caso</Eyebrow>
        <span
          data-next="row"
          className="flex items-center font-display text-h2 font-light md:text-h1 xl:text-[88px] xl:leading-[1.04] xl:tracking-[-4px]"
        >
          {/* As a flex item the name is a block as tall as its line, and the
              gradient is clipped to that box: the padding gives letters like
              g room below it, and the margin keeps the layout the same. */}
          <span className="-mb-[0.2em] text-gradient-luminous pb-[0.2em]">
            {title}
          </span>
          <svg
            data-next="arrow"
            aria-hidden="true"
            viewBox="0 0 48 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="ml-[0.3em] h-[0.42em] w-[0.84em] shrink-0 overflow-visible"
          >
            <path
              data-next="shaft"
              d="M2 12H46"
              pathLength={100}
              strokeDasharray="100 200"
            />
            <path
              data-next="head"
              d="M46 12L37 3"
              pathLength={100}
              strokeDasharray="100 200"
            />
            <path
              data-next="head"
              d="M46 12L37 21"
              pathLength={100}
              strokeDasharray="100 200"
            />
          </svg>
        </span>
      </span>
    </Link>
  )
}
