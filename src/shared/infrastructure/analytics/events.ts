/**
 * GA4 events the site sends. gtag only exists after the visitor accepts the
 * cookie notice, so before that (and on previews) these calls do nothing.
 */
export type AnalyticsEvent =
  | 'sign_up'
  | 'generate_lead'
  | 'whatsapp_click'
  | 'email_click'
  | 'social_click'
  | 'video_start'
  | 'video_complete'
  | 'blog_post_view'
  | 'blog_post_select'
  | 'blog_contact_click'
  | 'blog_pdf_download'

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

/** Social networks by the domain their links point to. */
const SOCIAL_NETWORKS: Readonly<Record<string, string>> = {
  'facebook.com': 'facebook',
  'fb.com': 'facebook',
  'instagram.com': 'instagram',
  'youtube.com': 'youtube',
  'youtu.be': 'youtube',
  'tiktok.com': 'tiktok',
  'linkedin.com': 'linkedin',
  'x.com': 'x',
  'twitter.com': 'x',
}

/** The social network a host belongs to, subdomains included. */
export const socialNetworkOf = (hostname: string): string | null => {
  const host = hostname.toLowerCase()
  for (const [domain, network] of Object.entries(SOCIAL_NETWORKS)) {
    if (host === domain || host.endsWith(`.${domain}`)) return network
  }
  return null
}

const trackLink = (link: HTMLAnchorElement): void => {
  const url = new URL(link.href, location.href)
  const page_path = location.pathname
  if (url.protocol === 'mailto:') {
    trackEvent('email_click', { page_path })
    return
  }
  if (url.hostname === WHATSAPP_HOST) {
    trackEvent('whatsapp_click', { page_path })
    return
  }
  const network = socialNetworkOf(url.hostname)
  if (network) trackEvent('social_click', { network, page_path })
}

const onDocumentClick = (event: MouseEvent): void => {
  const target = event.target
  if (!(target instanceof Element)) return
  const link = target.closest('a[href]')
  if (link instanceof HTMLAnchorElement) trackLink(link)
}

/**
 * Sends whatsapp_click, email_click and social_click for those links,
 * wherever they are on the page.
 */
export const trackLinkClicks = (): (() => void) => {
  document.addEventListener('click', onDocumentClick, { capture: true })
  return () =>
    document.removeEventListener('click', onDocumentClick, { capture: true })
}
