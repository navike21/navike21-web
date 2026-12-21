'use client'

import Script from 'next/script'
import { useEffect } from 'react'

import { removeAnalyticsCookies } from './consent'
import { CookieNotice } from './CookieNotice'
import { trackWhatsappClicks } from './events'
import { useAnalyticsConsent } from './useAnalyticsConsent'

type GoogleAnalyticsProps = {
  /** Already validated by readAnalyticsEnv; null never loads GA. */
  readonly measurementId: string | null
  /** Show the cookie notice; true in production with an ID, and on previews. */
  readonly askConsent: boolean
}

const GTAG_URL = 'https://www.googletagmanager.com/gtag/js'

/**
 * Loads gtag.js only after the visitor accepts the cookie notice. GA4's
 * enhanced measurement counts the App Router's client navigations as page
 * views on its own. If the visitor later rejects, GA's own opt-out flag
 * stops it on this page and its cookies are removed.
 */
export function GoogleAnalytics({
  measurementId,
  askConsent,
}: GoogleAnalyticsProps) {
  const consent = useAnalyticsConsent()

  useEffect(() => {
    if (consent !== 'denied') return
    if (measurementId !== null) {
      Reflect.set(globalThis, `ga-disable-${measurementId}`, true)
    }
    removeAnalyticsCookies()
  }, [consent, measurementId])

  const measuring = consent === 'granted' && measurementId !== null
  useEffect(() => (measuring ? trackWhatsappClicks() : undefined), [measuring])

  if (!askConsent) return null
  if (consent === 'unanswered') return <CookieNotice />
  if (consent !== 'granted' || measurementId === null) return null

  return (
    <>
      <Script
        src={`${GTAG_URL}?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window['ga-disable-${measurementId}']=false;window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}');`}
      </Script>
    </>
  )
}
