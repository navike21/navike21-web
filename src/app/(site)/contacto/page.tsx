import { ContactForm } from '@modules/contact/client'
import { loadServiceLinks } from '@modules/services'
import { loadPublicSiteSettings } from '@modules/settings'
import {
  ContactScreen,
  PRIVACY_POLICY_PATH,
  SiteFooter,
  SiteHeader,
  whatsappUrl,
} from '@modules/site'
import { loadContactTexts } from '@modules/texts'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contacto',
  description:
    'Escríbenos por WhatsApp, por correo o con el formulario. Te respondemos con claridad desde el primer mensaje.',
  alternates: { canonical: '/contacto' },
}

export default async function ContactPage() {
  const [texts, settings] = await Promise.all([
    loadContactTexts(),
    loadPublicSiteSettings(),
  ])
  return (
    <>
      <SiteHeader />
      <main>
        <ContactScreen
          hero={texts.hero}
          form={texts.form}
          next={texts.next}
          contact={settings}
        >
          <ContactForm
            whatsappHref={whatsappUrl(settings.whatsappNumber)}
            privacyHref={PRIVACY_POLICY_PATH}
          />
        </ContactScreen>
      </main>
      <SiteFooter services={await loadServiceLinks()} />
    </>
  )
}
