import { SITE_OPEN_GRAPH } from '@modules/site'
import { GoogleAnalytics } from '@shared/infrastructure/analytics'
import { readAnalyticsEnv, readAppEnv } from '@shared/infrastructure/config'
import { fontVariables } from '@shared/styles/fonts'
import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'

export const metadata: Metadata = {
  metadataBase: readAppEnv().appUrl,
  title: {
    default: 'navike21 · Software, web y apps a medida',
    template: '%s · navike21',
  },
  description:
    'Empresa de software de Lima: desarrollamos webs, sistemas y apps a medida para pymes y emprendedores.',
  openGraph: { ...SITE_OPEN_GRAPH, type: 'website' },
  twitter: { card: 'summary_large_image' },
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
