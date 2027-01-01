import { loadPublicSiteSettings } from '@modules/settings'
import { SITE_OPEN_GRAPH, SITE_VERIFICATION } from '@modules/site'
import { GoogleAnalytics } from '@shared/infrastructure/analytics'
import { readAnalyticsEnv, readAppEnv } from '@shared/infrastructure/config'
import { fontVariables } from '@shared/styles/fonts'
import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'

/**
 * Title and description from Ajustes → SEO por defecto, plus the site
 * verification tags that every page inherits.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { seoTitle, seoDescription } = await loadPublicSiteSettings()
  return {
    metadataBase: readAppEnv().appUrl,
    title: { default: seoTitle, template: '%s · navike21' },
    description: seoDescription,
    openGraph: { ...SITE_OPEN_GRAPH, type: 'website' },
    twitter: { card: 'summary_large_image' },
    verification: SITE_VERIFICATION,
  }
}

type RootLayoutProps = {
  readonly children: ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  const { measurementId, askConsent } = readAnalyticsEnv()

  return (
    <html lang="es" className={fontVariables} suppressHydrationWarning>
      <body>
        {children}
        <Analytics />
        <GoogleAnalytics
          measurementId={measurementId}
          askConsent={askConsent}
        />
      </body>
    </html>
  )
}
