import {
  ComingSoonScreen,
  PRIVACY_POLICY_PATH,
  SITE_CONTACT,
} from '@modules/site'
import { WaitlistForm } from '@modules/subscribers/client'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { absolute: 'navike21 · Nueva web en camino' },
  description:
    'Software, web y apps a medida para pymes y emprendedores. Abrimos el lunes 1 de marzo de 2027.',
  alternates: { canonical: '/' },
}

export default function HomePage() {
  return (
    <ComingSoonScreen>
      <WaitlistForm
        contactEmail={SITE_CONTACT.email}
        privacyHref={PRIVACY_POLICY_PATH}
      />
    </ComingSoonScreen>
  )
}
