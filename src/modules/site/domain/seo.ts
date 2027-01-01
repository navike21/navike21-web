import type { OpeningDay, PublicSiteSettings } from '@modules/settings'

import { COMPANY } from './siteInfo'

/**
 * Open Graph fields every page shares. A page that sets its own openGraph
 * replaces the layout's whole object, so it spreads these in.
 */
export const SITE_OPEN_GRAPH = {
  siteName: 'navike21',
  locale: 'es_PE',
} as const

/**
 * Site ownership tags for the head of every page. Meta Business reads
 * facebook-domain-verification to verify navike21.com.
 */
export const SITE_VERIFICATION = {
  other: { 'facebook-domain-verification': '89i2ekqbzqahqrgem8dibz7dryydhm' },
} as const

const ADDRESS = {
  streetAddress: 'Jr. Pomabamba 361',
  addressLocality: 'Breña',
  addressRegion: 'Lima',
  addressCountry: 'PE',
} as const

const SCHEMA_DAYS: Readonly<Record<OpeningDay, readonly string[]>> = {
  weekdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  saturday: ['Saturday'],
  sunday: ['Sunday'],
}

const openingHours = (hours: NonNullable<PublicSiteSettings['hours']>) =>
  (['weekdays', 'saturday', 'sunday'] as const)
    .filter((day) => hours[day].open)
    .map((day) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: SCHEMA_DAYS[day],
      opens: hours[day].from,
      closes: hours[day].to,
    }))

type OrganizationContact = Pick<
  PublicSiteSettings,
  'email' | 'whatsappNumber' | 'social' | 'hours'
>

/**
 * schema.org Organization for Google (name, legal name, RUC, logo, contact),
 * with the profiles and hours saved in Ajustes when there are any.
 */
export const organizationJsonLd = (
  siteUrl: URL,
  contact: OrganizationContact,
) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'navike21',
  legalName: COMPANY.registeredName,
  taxID: COMPANY.ruc,
  url: siteUrl.href,
  logo: new URL('/apple-icon', siteUrl).href,
  email: contact.email,
  telephone: `+${contact.whatsappNumber}`,
  foundingDate: '2021',
  address: { '@type': 'PostalAddress', ...ADDRESS },
  ...(contact.social.length > 0 && {
    sameAs: contact.social.map((profile) => profile.href),
  }),
  ...(contact.hours && {
    openingHoursSpecification: openingHours(contact.hours),
  }),
})

/** Escapes < so the JSON can't close the script tag it lives in. */
export const serializeJsonLd = (data: object): string =>
  JSON.stringify(data).replaceAll('<', String.raw`\u003c`)
