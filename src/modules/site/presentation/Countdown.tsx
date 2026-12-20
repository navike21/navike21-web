'use client'

import { useEffect, useState } from 'react'

import { timeLeftUntil, type TimeLeft } from '../domain/launch'

type CountdownProps = {
  /** ISO date the countdown reaches zero at. */
  readonly target: string
  /** Server time when the page was made, so the first render matches. */
  readonly startedAt: number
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

const twoDigits = (value: number): string => String(value).padStart(2, '0')

/** Days, hours, minutes and seconds left, ticking every second. */
export const Countdown = ({ target, startedAt }: CountdownProps) => {
  const [now, setNow] = useState(startedAt)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS)
    return () => clearInterval(timer)
  }, [])

  const left = timeLeftUntil(new Date(target), new Date(now))

  return (
    <div
      role="timer"
      aria-live="off"
      className="flex items-center gap-3 sm:gap-4"
    >
      {UNITS.map((unit, index) => (
        <div key={unit.key} className="flex items-center gap-3 sm:gap-4">
          {index > 0 ? (
            <span
              aria-hidden="true"
              className="hidden font-display text-[48px] font-light text-content-primary/30 sm:block"
            >
              :
            </span>
          ) : null}
          <div className="flex h-22 w-19 flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-white/4 backdrop-blur-md sm:size-37 sm:gap-2.5 sm:rounded-3xl">
            <span className="font-display text-[32px] leading-none font-light tracking-[-1px] tabular-nums sm:text-[64px] sm:tracking-[-2px]">
              {twoDigits(left[unit.key])}
            </span>
            <span className="font-mono text-[10px] font-medium tracking-[0.08em] text-cyan-300 uppercase sm:text-label">
              <span className="sm:hidden">{unit.shortLabel}</span>
              <span className="hidden sm:inline">{unit.label}</span>
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
