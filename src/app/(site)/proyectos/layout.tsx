import { ContactForm } from '@modules/contact/client'
import {
  ContactSection,
  SiteFooter,
  SiteHeader,
  SITE_CONTACT,
  whatsappUrl,
} from '@modules/site'
import type { ReactNode } from 'react'

type SiteLayoutProps = {
  readonly children: ReactNode
}

export default function ProjectsLayout({ children }: SiteLayoutProps) {
  return (
    <>
      <SiteHeader />
      <main>
        {children}
        <ContactSection>
          <ContactForm
            whatsappHref={whatsappUrl(SITE_CONTACT.whatsappNumber)}
          />
        </ContactSection>
      </main>
      <SiteFooter />
    </>
  )
}
