import { ContactForm } from '@modules/contact/client'
import {
  ContactSection,
  PRIVACY_POLICY_PATH,
  SiteFooter,
  SiteHeader,
  SITE_CONTACT,
  whatsappUrl,
} from '@modules/site'
import type { ReactNode } from 'react'

type SiteLayoutProps = {
  readonly children: ReactNode
}

export default function ServicesLayout({ children }: SiteLayoutProps) {
  return (
    <>
      <SiteHeader />
      <main>
        {children}
        <ContactSection>
          <ContactForm
            whatsappHref={whatsappUrl(SITE_CONTACT.whatsappNumber)}
            privacyHref={PRIVACY_POLICY_PATH}
          />
        </ContactSection>
      </main>
      <SiteFooter />
    </>
  )
}
