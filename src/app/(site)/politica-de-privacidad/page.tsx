import { loadServiceLinks } from '@modules/services'
import { PrivacyPolicyScreen, SiteFooter, SiteHeader } from '@modules/site'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description:
    'Cómo navike21 trata tus datos personales según la ley peruana: qué recogemos, para qué y cómo ejercer tus derechos.',
  alternates: { canonical: '/politica-de-privacidad' },
}

export default async function PrivacyPolicyPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PrivacyPolicyScreen />
      </main>
      <SiteFooter services={await loadServiceLinks()} />
    </>
  )
}
