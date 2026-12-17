'use client'

import {
  type CSSProperties,
  type RefObject,
  useLayoutEffect,
  useState,
} from 'react'

const GAP = 6
const MIN_ROOM_BELOW = 240

const placeUnder = (anchor: HTMLElement): CSSProperties => {
  const rect = anchor.getBoundingClientRect()
  const roomBelow = window.innerHeight - rect.bottom
  const flip = roomBelow < MIN_ROOM_BELOW && rect.top > roomBelow
  return {
    position: 'fixed',
    left: rect.left,
    width: rect.width,
    ...(flip
      ? {
          bottom: window.innerHeight - rect.top + GAP,
          transformOrigin: 'bottom',
        }
      : { top: rect.bottom + GAP, transformOrigin: 'top' }),
  }
}

/**
 * Fixed position under the anchor (above it when there is no room), kept in
 * place on scroll and resize. The list lives in a portal, so tables, cards and
 * modals with overflow never clip it.
 */
export const useAnchoredPosition = (
  anchorRef: RefObject<HTMLElement | null>,
  isOpen: boolean,
): CSSProperties | undefined => {
  const [style, setStyle] = useState<CSSProperties>()

  useLayoutEffect(() => {
    const anchor = anchorRef.current
    if (!isOpen || !anchor) return undefined
    const update = () => setStyle(placeUnder(anchor))
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [anchorRef, isOpen])

  return isOpen ? style : undefined
}
