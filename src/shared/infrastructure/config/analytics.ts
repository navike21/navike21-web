/**
 * Google Analytics 4 runs only on the production site, so previews and local
 * runs never send visits. Set NEXT_PUBLIC_GA_MEASUREMENT_ID in Vercel
 * (Production) with the property's measurement ID, such as G-ABC123XYZ.
 * GA only loads after the visitor accepts the cookie notice.
 */
const MEASUREMENT_ID = /^G-[A-Z0-9]{4,20}$/

export type AnalyticsEnv = {
  /** null when GA must not load: not production, or no valid ID. */
  readonly measurementId: string | null
  /** Show the cookie notice: in production with an ID, and on previews for review. */
  readonly askConsent: boolean
}

export const readAnalyticsEnv = (
  source: Readonly<Record<string, string | undefined>> = process.env,
): AnalyticsEnv => {
  const id = source['NEXT_PUBLIC_GA_MEASUREMENT_ID']?.trim().toUpperCase()
  const isProduction = source['VERCEL_ENV'] === 'production'
  const measurementId =
    isProduction && id !== undefined && MEASUREMENT_ID.test(id) ? id : null
  return {
    measurementId,
    askConsent: measurementId !== null || source['VERCEL_ENV'] === 'preview',
  }
}
