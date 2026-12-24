'use client'

import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@shared/ui'
import { useRef, type ReactNode } from 'react'

/* Below this much scroll the footer has no room to follow the page. */
const MIN_ROOM = 160

/**
 * Where the footer's scene runs, in page scroll: from when its top shows at
 * the bottom of the screen to the end of the page. A short page that never
 * reaches that far gets no scene.
 */
export const footerRange = (
  footerTop: number,
  viewportHeight: number,
  maxScroll: number,
): { readonly start: number; readonly end: number } | undefined => {
  const start = Math.max(0, footerTop - viewportHeight)
  return maxScroll - start < MIN_ROOM ? undefined : { start, end: maxScroll }
}

/**
 * The footer follows the scroll, like the words of the manifesto: as the page
 * ends its top line draws across and the logo, the columns and their links
 * rise and light up one after another. Scrolling back up undoes it.
 */
export const FooterMotion = ({
  children,
}: {
  readonly children: ReactNode
}) => {
  const scope = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const element = scope.current
      if (!element) return
      const media = gsap.matchMedia()
      media.add(MOTION_OK, () => {
        const range = (): ReturnType<typeof footerRange> =>
          footerRange(
            element.getBoundingClientRect().top + window.scrollY,
            window.innerHeight,
            ScrollTrigger.maxScroll(window),
          )
        // A page too short to scroll shows its footer as it is.
        if (!range()) return undefined
        // Every row starts hidden, also those whose turn comes late.
        gsap.set('[data-footer="line"]', {
          scaleX: 0,
          transformOrigin: 'left center',
        })
        gsap.set('[data-footer="item"]', { opacity: 0.08, y: 32 })
        const timeline = gsap
          .timeline({
            defaults: { ease: 'power2.out' },
            scrollTrigger: {
              trigger: element,
              start: () => range()?.start ?? 0,
              end: () => range()?.end ?? 1,
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          })
          .to('[data-footer="line"]', { scaleX: 1, duration: 1, ease: 'none' })
          .to(
            '[data-footer="item"]',
            { opacity: 1, y: 0, duration: 0.6, stagger: 0.06 },
            0.05,
          )
        return () => {
          timeline.scrollTrigger?.kill()
          gsap.set('[data-footer]', { clearProps: 'all' })
        }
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
