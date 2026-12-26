import { ScrollToTop } from '@modules/site'
import { PageTransition } from '@shared/ui'
import type { ReactNode } from 'react'

/** Templates remount on each navigation, so the page can leave and enter. */
export default function Template({
  children,
}: {
  readonly children: ReactNode
}) {
  return (
    <>
      <ScrollToTop />
      <PageTransition>{children}</PageTransition>
    </>
  )
}
