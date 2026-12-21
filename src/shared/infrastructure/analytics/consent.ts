/**
 * The visitor's answer to the cookie notice, kept in localStorage (not a
 * cookie) so it never travels to the server. A tiny external store read with
 * useSyncExternalStore; 'unknown' is the server value, so nothing shows
 * before the browser has read the answer.
 */
export type AnalyticsConsent = 'granted' | 'denied' | 'unanswered' | 'unknown'

export const CONSENT_STORAGE_KEY = 'n21-analytics-consent'
const CHANGE_EVENT = 'n21:analytics-consent'

const safeStorage = (): Storage | null => {
  try {
    return globalThis.localStorage ?? null
  } catch {
    // Storage blocked by the browser: treat it as no answer.
    return null
  }
}

export const readConsent = (): AnalyticsConsent => {
  const value = safeStorage()?.getItem(CONSENT_STORAGE_KEY)
  return value === 'granted' || value === 'denied' ? value : 'unanswered'
}

const notify = (): void => {
  globalThis.dispatchEvent(new Event(CHANGE_EVENT))
}

export const saveConsent = (value: 'granted' | 'denied'): void => {
  safeStorage()?.setItem(CONSENT_STORAGE_KEY, value)
  notify()
}

/** Forgets the answer so the notice shows again. */
export const resetConsent = (): void => {
  safeStorage()?.removeItem(CONSENT_STORAGE_KEY)
  notify()
}

export const subscribeToConsent = (onChange: () => void): (() => void) => {
  globalThis.addEventListener(CHANGE_EVENT, onChange)
  globalThis.addEventListener('storage', onChange)
  return () => {
    globalThis.removeEventListener(CHANGE_EVENT, onChange)
    globalThis.removeEventListener('storage', onChange)
  }
}

export const serverConsent = (): AnalyticsConsent => 'unknown'

/** Removes Google Analytics cookies (_ga, _ga_<id>) on this host and its parent domain. */
export const removeAnalyticsCookies = (): void => {
  const names = document.cookie
    .split(';')
    .map((entry) => entry.split('=')[0]?.trim() ?? '')
    .filter((name) => name === '_ga' || name.startsWith('_ga_'))
  const host = location.hostname
  const parent = host.split('.').slice(-2).join('.')
  for (const name of names) {
    for (const domain of ['', `; domain=${host}`, `; domain=.${parent}`]) {
      document.cookie = `${name}=; max-age=0; path=/${domain}`
    }
  }
}
