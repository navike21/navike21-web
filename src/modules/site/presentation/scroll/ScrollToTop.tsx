'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect } from 'react'

import { shouldScrollToTop } from './navigationScroll'

/*
 * Kept across remounts: the template that holds this remounts on every
 * navigation between sections.
 */
let lastPath: string | null = null
let fromHistory = false
let listening = false

const markHistoryNavigation = (): void => {
  fromHistory = true
}

/**
 * Opens every page reached by a link at its top, before the page transition
 * takes its picture of the new page, so the transition plays from the top.
 */
export const ScrollToTop = () => {
  const pathname = usePathname()

  useEffect(() => {
    if (listening) return
    listening = true
    window.addEventListener('popstate', markHistoryNavigation)
  }, [])

  useLayoutEffect(() => {
    const scroll = shouldScrollToTop({
      previous: lastPath,
      next: pathname,
      fromHistory,
      hash: window.location.hash,
    })
    lastPath = pathname
    fromHistory = false
    if (scroll) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return null
}
