import Script from 'next/script'

type GoogleAnalyticsProps = {
  /** Already validated by readAnalyticsEnv; null renders nothing. */
  readonly measurementId: string | null
}

const GTAG_URL = 'https://www.googletagmanager.com/gtag/js'

/**
 * Loads gtag.js after the page is interactive. GA4's enhanced measurement
 * counts the App Router's client navigations as page views on its own.
 */
export function GoogleAnalytics({ measurementId }: GoogleAnalyticsProps) {
  if (measurementId === null) return null

  return (
    <>
      <Script
        src={`${GTAG_URL}?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}');`}
      </Script>
    </>
  )
}
