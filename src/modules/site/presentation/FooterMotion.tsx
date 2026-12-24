'use client'

import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@shared/ui'
import { useRef, type ReactNode } from 'react'

/* Same curve as the rest of the site: "salida suave". */
const EASE_OUT = 'expo.out'

/**
 * The footer comes in as the page ends: its top line draws across, then the
 * logo, the columns and their links rise one after another.
 */
export const FooterMotion = ({
  children,
}: {
  readonly children: ReactNode
}) => {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const media = gsap.matchMedia()
      media.add(MOTION_OK, () => {
        const timeline = gsap
          .timeline({
            defaults: { ease: EASE_OUT },
            scrollTrigger: {
              trigger: scope.current,
              start: 'top 92%',
              once: true,
            },
          })
          .from('[data-footer="line"]', {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 1.4,
          })
          .from(
            '[data-footer="item"]',
            { opacity: 0, y: 24, duration: 1, stagger: 0.05 },
            0.15,
          )
        return () => timeline.scrollTrigger?.kill()
      })
      ScrollTrigger.refresh()
    },
    { scope },
  )

  return (
    <div ref={scope} className="relative">
      {children}
    </div>
  )
}
