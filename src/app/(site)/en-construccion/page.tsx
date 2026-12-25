import { loadPublicSiteSettings } from '@modules/settings'
import {
  ComingSoonScreen,
  organizationJsonLd,
  PRIVACY_POLICY_PATH,
  serializeJsonLd,
  SITE_OPEN_GRAPH,
  SITE_ORIGIN,
} from '@modules/site'
import { WaitlistForm } from '@modules/subscribers/client'
import type { Metadata } from 'next'

const TITLE = 'navike21 · Nueva web en camino'
const DESCRIPTION =
  'Software, web y apps a medida para pymes y emprendedores. Abrimos el viernes 1 de enero de 2027.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    ...SITE_OPEN_GRAPH,
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: '/',
  },
}

export default async function ComingSoonPage() {
  const contact = await loadPublicSiteSettings()
  const organization = organizationJsonLd(SITE_ORIGIN, contact)

  return (
    <ComingSoonScreen>
      <script
        type="application/ld+json"
        // Static data built here and escaped, never user input.
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(organization) }}
      />
      <WaitlistForm
        contactEmail={contact.email}
        privacyHref={PRIVACY_POLICY_PATH}
      />
    </ComingSoonScreen>
  )
}
