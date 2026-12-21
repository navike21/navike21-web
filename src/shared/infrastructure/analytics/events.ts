/**
 * GA4 events the site sends. gtag only exists after the visitor accepts the
 * cookie notice, so before that (and on previews) these calls do nothing.
 */
export type AnalyticsEvent = 'sign_up' | 'generate_lead' | 'whatsapp_click'

type Gtag = (command: 'event', name: string, params?: object) => void

const isGtag = (value: unknown): value is Gtag => typeof value === 'function'

export const trackEvent = (
  name: AnalyticsEvent,
  params?: Readonly<Record<string, string>>,
): void => {
  const gtag: unknown = Reflect.get(globalThis, 'gtag')
  if (isGtag(gtag)) gtag('event', name, params)
}

const WHATSAPP_HOST = 'wa.me'

const onDocumentClick = (event: MouseEvent): void => {
  const target = event.target
  if (!(target instanceof Element)) return
  const link = target.closest('a[href]')
  if (!(link instanceof HTMLAnchorElement)) return
  if (new URL(link.href, location.href).hostname !== WHATSAPP_HOST) return
  trackEvent('whatsapp_click', { page_path: location.pathname })
}

/** Sends whatsapp_click for any WhatsApp link on the page, wherever it is. */
export const trackWhatsappClicks = (): (() => void) => {
  document.addEventListener('click', onDocumentClick, { capture: true })
  return () =>
    document.removeEventListener('click', onDocumentClick, { capture: true })
}
