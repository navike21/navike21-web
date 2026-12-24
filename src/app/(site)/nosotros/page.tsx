import { ContactForm } from '@modules/contact/client'
import { loadServiceLinks } from '@modules/services'
import { loadPublicSiteSettings } from '@modules/settings'
import {
  AboutScreen,
  ContactSection,
  PRIVACY_POLICY_PATH,
  SiteFooter,
  SiteHeader,
  whatsappUrl,
} from '@modules/site'
import { loadAboutTexts, loadClosingSection } from '@modules/texts'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Nosotros',
  description:
    'navike21 nació en Chiclayo y creció en Lima: un equipo de software que trata cada proyecto como propio, con procesos claros desde el primer día.',
  alternates: { canonical: '/nosotros' },
}

export default async function AboutPage() {
  const [texts, closing, settings] = await Promise.all([
    loadAboutTexts(),
    loadClosingSection(),
    loadPublicSiteSettings(),
  ])
  return (
    <>
      <SiteHeader />
      <main>
        <AboutScreen
          {...texts}
          closing={
            <ContactSection texts={closing}>
              <ContactForm
                whatsappHref={whatsappUrl(settings.whatsappNumber)}
                privacyHref={PRIVACY_POLICY_PATH}
              />
            </ContactSection>
          }
        />
      </main>
      <SiteFooter services={await loadServiceLinks()} />
    </>
  )
}
