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
    default: 'navike21 · Software, web y marketing digital',
    template: '%s · navike21',
  },
  description:
    'Desarrollamos webs, software, apps y estrategias digitales para empresas.',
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
