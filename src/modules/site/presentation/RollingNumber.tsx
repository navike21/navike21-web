'use client'

import { gsap, useGSAP } from '@shared/ui'
import { useRef, useState } from 'react'

type RollingDigitProps = {
  readonly digit: string
  /** Slides the old digit up and the new one in from below. */
  readonly roll: boolean
}

type DigitPair = {
  readonly current: string
  /** The digit on its way out, only while it rolls. */
  readonly previous: string | null
}

const RollingDigit = ({ digit, roll }: RollingDigitProps) => {
  const scope = useRef<HTMLSpanElement>(null)
  const [pair, setPair] = useState<DigitPair>({
    current: digit,
    previous: null,
  })

  // Keep the old digit for the exit while the new one comes in.
  if (pair.current !== digit) {
    setPair({ current: digit, previous: roll ? pair.current : null })
  }

  useGSAP(
    () => {
      if (pair.previous === null) return
      const done = () => setPair((now) => ({ ...now, previous: null }))
      gsap
        .timeline({ onComplete: done })
        .fromTo(
          '[data-roll="out"]',
          { yPercent: 0, opacity: 1 },
          { yPercent: -100, opacity: 0, duration: 0.45, ease: 'power2.in' },
          0,
        )
        .fromTo(
          '[data-roll="in"]',
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.65, ease: 'expo.out' },
          0.12,
        )
    },
    { dependencies: [pair], scope },
  )

  return (
    // A fixed cell per digit: Poppins has no tabular figures, so a 1 would
    // be half as wide as a 0 and the number would jump. clip-path keeps the
    // rolling digits inside the cell on every browser.
    <span
      ref={scope}
      className="relative -my-[0.1em] inline-block h-[1.2em] w-[0.6em] overflow-hidden text-center leading-[1.2em] [clip-path:inset(0)]"
    >
      <span data-roll="in" className="absolute inset-0">
        {pair.current}
      </span>
      {pair.previous === null ? null : (
        <span aria-hidden="true" data-roll="out" className="absolute inset-0">
          {pair.previous}
        </span>
      )}
    </span>
  )
}

type RollingNumberProps = {
  /** Digits to show, for example "07". */
  readonly value: string
  readonly roll: boolean
}

type Place = {
  /** 1 for the ones, 10 for the tens, and so on: what keeps the digit. */
  readonly place: number
  readonly digit: string
}

/** Each digit with its place, counted from the right. */
const toPlaces = (value: string): readonly Place[] =>
  value.split('').map((digit, index) => ({
    place: 10 ** (value.length - 1 - index),
    digit,
  }))

/** A number whose digits roll like an odometer when they change. */
export const RollingNumber = ({ value, roll }: RollingNumberProps) => (
  <span className="inline-flex">
    {toPlaces(value).map(({ place, digit }) => (
      <RollingDigit key={place} digit={digit} roll={roll} />
    ))}
  </span>
)
