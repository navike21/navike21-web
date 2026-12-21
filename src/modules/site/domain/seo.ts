import { COMPANY, SITE_CONTACT, SITE_SOCIAL } from './siteInfo'

/**
 * Open Graph fields every page shares. A page that sets its own openGraph
 * replaces the layout's whole object, so it spreads these in.
 */
export const SITE_OPEN_GRAPH = {
  siteName: 'navike21',
  locale: 'es_PE',
} as const

const ADDRESS = {
  streetAddress: 'Jr. Pomabamba 361',
  addressLocality: 'Breña',
  addressRegion: 'Lima',
  addressCountry: 'PE',
} as const

/**
 * schema.org Organization for Google (name, legal name, RUC, logo, contact).
 * sameAs fills in on its own once SITE_SOCIAL lists the profiles.
 */
export const organizationJsonLd = (siteUrl: URL) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'navike21',
  legalName: COMPANY.registeredName,
  taxID: COMPANY.ruc,
  url: siteUrl.href,
  logo: new URL('/apple-icon', siteUrl).href,
  email: SITE_CONTACT.email,
  telephone: `+${SITE_CONTACT.whatsappNumber}`,
  foundingDate: '2021',
  address: { '@type': 'PostalAddress', ...ADDRESS },
  ...(SITE_SOCIAL.length > 0 && {
    sameAs: SITE_SOCIAL.map((profile) => profile.href),
  }),
})

/** Escapes < so the JSON can't close the script tag it lives in. */
export const serializeJsonLd = (data: object): string =>
  JSON.stringify(data).replaceAll('<', String.raw`\u003c`)
