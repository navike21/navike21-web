import {
  ComingSoonScreen,
  organizationJsonLd,
  PRIVACY_POLICY_PATH,
  serializeJsonLd,
  SITE_CONTACT,
  SITE_OPEN_GRAPH,
} from '@modules/site'
import { WaitlistForm } from '@modules/subscribers/client'
import { readAppEnv } from '@shared/infrastructure/config'
import type { Metadata } from 'next'

const TITLE = 'navike21 · Nueva web en camino'
const DESCRIPTION =
  'Software, web y apps a medida para pymes y emprendedores. Abrimos el lunes 1 de marzo de 2027.'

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

export default function HomePage() {
  const organization = organizationJsonLd(readAppEnv().publicUrl)

  return (
    <ComingSoonScreen>
      <script
        type="application/ld+json"
        // Static data built here and escaped, never user input.
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(organization) }}
      />
      <WaitlistForm
        contactEmail={SITE_CONTACT.email}
        privacyHref={PRIVACY_POLICY_PATH}
      />
    </ComingSoonScreen>
  )
}
