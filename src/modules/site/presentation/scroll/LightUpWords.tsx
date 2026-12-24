'use client'

import { gsap, MOTION_OK, useGSAP } from '@shared/ui'
import { useRef, type ReactNode } from 'react'

/* How dim a word waits before the scroll lights it up. */
export const DIM_WORD = 0.16

/**
 * Texto que se enciende, as in the manifesto: the words of a title go from
 * dim to bright as the page scrolls, and dim again when it scrolls back. The
 * words are the `[data-word]` spans inside, as HighlightedText makes them with
 * `byWord`. With reduced motion the title shows as it is.
 */
export const LightUpWords = ({
  children,
}: {
  readonly children: ReactNode
}) => {
  const root = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const words = root.current?.querySelectorAll('[data-word]')
      if (!words || words.length === 0) return
      const media = gsap.matchMedia()
      media.add(MOTION_OK, () => {
        gsap.fromTo(
          words,
          { opacity: DIM_WORD },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: {
              trigger: root.current,
              start: 'top 85%',
              end: () => `+=${window.innerHeight * 0.6}`,
              scrub: true,
              // Measured after the pinned chapters above it have made room.
              refreshPriority: -1,
            },
          },
        )
      })
    },
    { scope: root },
  )

  return <span ref={root}>{children}</span>
}
