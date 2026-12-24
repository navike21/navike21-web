import { ContactForm } from '@modules/contact/client'
import { loadServiceLinks } from '@modules/services'
import { loadPublicSiteSettings } from '@modules/settings'
import {
  ContactSection,
  PRIVACY_POLICY_PATH,
  ProcessScreen,
  SiteFooter,
  SiteHeader,
  whatsappUrl,
} from '@modules/site'
import { loadClosingSection, loadProcessTexts } from '@modules/texts'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Cómo trabajamos',
  description:
    'Escuchamos, diseñamos, construimos y te acompañamos: un proceso claro, con entregables que apruebas en cada etapa.',
  alternates: { canonical: '/como-trabajamos' },
}

export default async function ProcessPage() {
  const [texts, closing, settings] = await Promise.all([
    loadProcessTexts(),
    loadClosingSection(),
    loadPublicSiteSettings(),
  ])
  return (
    <>
      <SiteHeader />
      <main>
        <ProcessScreen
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
