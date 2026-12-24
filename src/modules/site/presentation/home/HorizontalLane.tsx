'use client'

import { gsap, MOTION_OK, useGSAP } from '@shared/ui'
import { useRef, useState, type ReactNode } from 'react'

/** Wide screens: the section holds still and the cards travel sideways. */
const PINNED_LANE = `${MOTION_OK} and (min-width: 1024px)`

/** 0 → 1 along the lane, to the card that is in front: 0, 1, 2… */
export const laneIndex = (progress: number, count: number): number =>
  Math.min(count - 1, Math.max(0, Math.round(progress * (count - 1))))

/* Where the pinned cards sit: centred in the room under the fixed header. */
export const pinTop = (element: HTMLElement): number => {
  const header = document.querySelector('header')?.offsetHeight ?? 0
  const room = window.innerHeight - header
  return header + Math.max(16, (room - element.offsetHeight) / 2)
}

const pad = (value: number): string => String(value).padStart(2, '0')

type HorizontalLaneProps = {
  /** What the cards are, for screen readers: "Servicios". */
  readonly label: string
  readonly count: number
  /** One <li> per card. */
  readonly children: ReactNode
}

/**
 * A row of cards. On a phone it slides with the finger; on a wide screen,
 * with motion allowed, the cards stay pinned under the header while the scroll moves the
 * cards. Without JavaScript it is a plain scrolling row.
 */
export const HorizontalLane = ({
  label,
  count,
  children,
}: HorizontalLaneProps) => {
  const root = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  useGSAP(
    () => {
      const element = root.current
      const viewport = element?.querySelector<HTMLElement>('[data-viewport]')
      const lane = element?.querySelector<HTMLElement>('[data-lane]')
      if (!element || !viewport || !lane) return

      const media = gsap.matchMedia()
      media.add(PINNED_LANE, () => {
        const distance = (): number => lane.scrollWidth - viewport.clientWidth
        if (distance() <= 0) return undefined
        viewport.dataset['pinned'] = 'true'
        gsap.to(lane, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            // The cards and their counter hold still, centred in the room
            // under the fixed header, so no card is ever cut, even on a
            // short screen like 1366×768.
            trigger: element,
            start: () => `top ${pinTop(element)}`,
            end: () => `+=${distance()}`,
            pin: true,
            // Its parent is a flex column, where GSAP would skip the spacing
            // and let the next section slide under the cards.
            pinSpacing: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => setIndex(laneIndex(self.progress, count)),
          },
        })
        return () => {
          delete viewport.dataset['pinned']
        }
      })
    },
    { scope: root, dependencies: [count] },
  )

  const onScroll = (event: React.UIEvent<HTMLDivElement>): void => {
    const viewport = event.currentTarget
    if (viewport.dataset['pinned']) return
    const room = viewport.scrollWidth - viewport.clientWidth
    setIndex(laneIndex(room > 0 ? viewport.scrollLeft / room : 0, count))
  }

  return (
    <div ref={root} className="flex flex-col gap-10 md:gap-12">
      <div
        data-viewport=""
        onScroll={onScroll}
        className="-mx-6 snap-x snap-mandatory scroll-px-6 [scrollbar-width:none] overflow-x-auto px-6 data-[pinned=true]:overflow-visible md:-mx-12 md:scroll-px-12 md:px-12 xl:mx-0 xl:scroll-px-0 xl:px-0 [&::-webkit-scrollbar]:hidden"
      >
        <ul
          aria-label={label}
          data-lane=""
          className="flex w-max gap-4 md:gap-6"
        >
          {children}
        </ul>
      </div>
      {count > 1 ? (
        <div aria-hidden="true" className="flex items-center gap-5">
          <span className="font-mono text-label text-content-tertiary">
            {pad(index + 1)} / {pad(count)}
          </span>
          <span className="relative h-0.5 w-40 overflow-hidden rounded-full bg-line-strong md:w-60">
            <span
              className="absolute inset-y-0 left-0 bg-gradient-brand transition-[width] duration-(--duration-slow) ease-out-soft"
              style={{ width: `${((index + 1) / count) * 100}%` }}
            />
          </span>
        </div>
      ) : null}
    </div>
  )
}
