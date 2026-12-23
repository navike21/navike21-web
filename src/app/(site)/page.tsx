import { ProvisionalHome, SiteFooter, SiteHeader } from '@modules/site'
import type { Metadata } from 'next'

/*
 * While SITE_MODE is coming_soon, / shows the countdown through a rewrite in
 * src/proxy.ts. This page is what / shows once the site is open.
 */
export const metadata: Metadata = {
  title: { absolute: 'navike21' },
  // Provisional until Inicio is built: never indexed.
  robots: { index: false, follow: false },
}

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <ProvisionalHome />
      </main>
      <SiteFooter />
    </>
  )
}
