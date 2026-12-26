'use client'

import { usePathname } from 'next/navigation'
import Script from 'next/script'
import { useEffect } from 'react'

import { isAdminPath } from '../config/siteRouting'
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
 * stops it on this page and its cookies are removed. The content manager
 * (/admin) is never measured: no notice, no script, and if gtag was already
 * loaded on the public site, its opt-out flag is on while the visitor is there.
 */
export function GoogleAnalytics({
  measurementId,
  askConsent,
}: GoogleAnalyticsProps) {
  const consent = useAnalyticsConsent()
  const inAdmin = isAdminPath(usePathname())

  useEffect(() => {
    if (consent !== 'denied') return
    if (measurementId !== null) {
      Reflect.set(globalThis, `ga-disable-${measurementId}`, true)
    }
    removeAnalyticsCookies()
  }, [consent, measurementId])

  const loaded = consent === 'granted' && measurementId !== null
  useEffect(() => {
    if (!loaded) return
    Reflect.set(globalThis, `ga-disable-${measurementId}`, inAdmin)
  }, [loaded, measurementId, inAdmin])

  const measuring = loaded && !inAdmin
  useEffect(() => (measuring ? trackWhatsappClicks() : undefined), [measuring])

  if (!askConsent || inAdmin) return null
  if (consent === 'unanswered') return <CookieNotice />
  if (consent !== 'granted' || measurementId === null) return null

  return (
    <>
      <Script
        src={`${GTAG_URL}?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window['ga-disable-${measurementId}']=false;window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}',{allow_google_signals:false,allow_ad_personalization_signals:false});`}
      </Script>
    </>
  )
}
