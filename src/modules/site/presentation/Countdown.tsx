'use client'

import { gsap, motionAllowed, useGSAP } from '@shared/ui'
import { useEffect, useRef, useState } from 'react'

import { timeLeftUntil, type TimeLeft } from '../domain/launch'
import { RollingNumber } from './RollingNumber'

type CountdownProps = {
  /** ISO date the countdown reaches zero at. */
  readonly target: string
  /** Server time when the page was made, so the first render matches. */
  readonly startedAt: number
  /**
   * Counts up from zero on arrival, rolls each digit as it changes and fills
   * the seconds border. Only when the person allows motion.
   */
  readonly animated?: boolean
  /** Seconds to wait before the count up, to follow the page entrance. */
  readonly introDelay?: number
}

type Unit = {
  readonly key: keyof TimeLeft
  readonly label: string
  readonly shortLabel: string
}

const UNITS: readonly Unit[] = [
  { key: 'days', label: 'Días', shortLabel: 'Días' },
  { key: 'hours', label: 'Horas', shortLabel: 'Horas' },
  { key: 'minutes', label: 'Minutos', shortLabel: 'Min' },
  { key: 'seconds', label: 'Segundos', shortLabel: 'Seg' },
]

const TICK_MS = 1000
const SECONDS_PER_MINUTE = 60
const COUNT_UP_SECONDS = 1.8
const MAX_INTRO_BLUR_PX = 10

const twoDigits = (value: number): string => String(value).padStart(2, '0')

/** Share of the current minute already gone, from 0 to 1. */
const minuteProgress = (seconds: number): number =>
  (SECONDS_PER_MINUTE - seconds) / SECONDS_PER_MINUTE

type CardProps = {
  readonly unit: Unit
  readonly value: number
  /** Real seconds left, for the progress border. */
  readonly seconds: number
  readonly roll: boolean
  readonly animated: boolean
  readonly blur: number
}

const CountdownCard = ({
  unit,
  value,
  seconds,
  roll,
  animated,
  blur,
}: CardProps) => {
  const card = useRef<HTMLDivElement>(null)
  const lastProgress = useRef<number | null>(null)
  const isSeconds = unit.key === 'seconds'

  // Days, hours and minutes light up when they change.
  useGSAP(
    () => {
      if (!roll || isSeconds) return
      gsap.fromTo(
        '[data-flash]',
        { opacity: 0.9 },
        { opacity: 0, duration: 1.2, ease: 'power2.out' },
      )
      gsap.fromTo(
        card.current,
        { scale: 1.04 },
        { scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.5)' },
      )
    },
    { dependencies: [value], scope: card },
  )

  // The seconds border fills as the minute goes by.
  useGSAP(
    () => {
      if (!isSeconds) return
      const progress = minuteProgress(seconds)
      const ring = '[data-progress]'
      const previous = lastProgress.current
      lastProgress.current = progress
      if (!animated || previous === null) {
        gsap.set(ring, { '--progress': progress })
        return
      }
      if (progress < previous) {
        // A new minute: the border empties with a short flash and refills.
        gsap.fromTo(
          ring,
          { '--progress': 0, opacity: 0.2 },
          {
            '--progress': progress,
            opacity: 1,
            duration: 0.6,
            ease: 'power3.out',
          },
        )
        return
      }
      gsap.to(ring, {
        '--progress': progress,
        duration: 0.9,
        ease: 'power2.out',
      })
    },
    { dependencies: [seconds], scope: card },
  )

  return (
    <div
      ref={card}
      data-intro="card"
      className="relative flex h-22 w-19 flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-white/4 backdrop-blur-md sm:size-37 sm:gap-2.5 sm:rounded-3xl"
    >
      <span
        aria-hidden="true"
        data-flash
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(80%_80%_at_50%_0%,rgb(74_225_255/0.22),transparent)] opacity-0 shadow-[inset_0_0_0_1px_rgb(74_225_255/0.5)]"
      />
      {isSeconds ? (
        <span
          aria-hidden="true"
          data-progress
          className="pointer-events-none absolute -inset-px rounded-[inherit] border-progress"
        />
      ) : null}
      <span
        className="font-display text-[32px] leading-none font-light tracking-[-1px] tabular-nums sm:text-[64px] sm:tracking-[-2px]"
        style={blur > 0 ? { filter: `blur(${blur}px)` } : undefined}
      >
        <RollingNumber value={twoDigits(value)} roll={roll} />
      </span>
      <span className="font-mono text-[10px] font-medium tracking-[0.08em] text-cyan-300 uppercase sm:text-label">
        <span className="sm:hidden">{unit.shortLabel}</span>
        <span className="hidden sm:inline">{unit.label}</span>
      </span>
    </div>
  )
}

/** Days, hours, minutes and seconds left, ticking every second. */
export const Countdown = ({
  target,
  startedAt,
  animated = false,
  introDelay = 0,
}: CountdownProps) => {
  const [now, setNow] = useState(startedAt)
  // Share of each value shown: below 1 while the numbers count up.
  const [share, setShare] = useState(1)
  const [rolling, setRolling] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS)
    return () => clearInterval(timer)
  }, [])

  useGSAP(() => {
    if (!animated || !motionAllowed()) return
    const counter = { share: 0 }
    gsap.to(counter, {
      share: 1,
      duration: COUNT_UP_SECONDS,
      delay: introDelay,
      ease: 'expo.out',
      onUpdate: () => setShare(counter.share),
      onComplete: () => setRolling(true),
    })
    setShare(0)
  })

  const left = timeLeftUntil(new Date(target), new Date(now))
  const blur = share < 1 ? (1 - share) * MAX_INTRO_BLUR_PX : 0

  return (
    <div
      role="timer"
      aria-live="off"
      className="flex items-center gap-3 perspective-[900px] sm:gap-4"
    >
      {UNITS.map((unit, index) => (
        <div key={unit.key} className="flex items-center gap-3 sm:gap-4">
          {index > 0 ? (
            <span
              aria-hidden="true"
              data-intro="colon"
              className="hidden sm:block"
            >
              <span className="block font-display text-[48px] font-light text-content-primary/30 motion-safe:animate-colon-pulse motion-safe:text-content-primary">
                :
              </span>
            </span>
          ) : null}
          <CountdownCard
            unit={unit}
            value={Math.round(left[unit.key] * share)}
            seconds={left.seconds}
            roll={rolling}
            animated={animated}
            blur={blur}
          />
        </div>
      ))}
    </div>
  )
}
