/**
 * Google Analytics 4 runs on Vercel's production and preview deployments,
 * never on local runs. Each environment has its own property:
 * NEXT_PUBLIC_GA_MEASUREMENT_ID holds the "navike21" ID in Production and the
 * "navike21 QA" ID in Preview, so tagging is checked on every pull request
 * without touching production data. GA only loads after the visitor accepts
 * the cookie notice.
 */
const MEASUREMENT_ID = /^G-[A-Z0-9]{4,20}$/
const MEASURED_ENVIRONMENTS = new Set(['production', 'preview'])

export type AnalyticsEnv = {
  /** null when GA must not load: a local run, or no valid ID. */
  readonly measurementId: string | null
  /** Show the cookie notice: with an ID, and on every preview for review. */
  readonly askConsent: boolean
}

export const readAnalyticsEnv = (
  source: Readonly<Record<string, string | undefined>> = process.env,
): AnalyticsEnv => {
  const id = source['NEXT_PUBLIC_GA_MEASUREMENT_ID']?.trim().toUpperCase()
  const measured = MEASURED_ENVIRONMENTS.has(source['VERCEL_ENV'] ?? '')
  const measurementId =
    measured && id !== undefined && MEASUREMENT_ID.test(id) ? id : null
  return {
    measurementId,
    askConsent: measurementId !== null || source['VERCEL_ENV'] === 'preview',
  }
}
