import { ContactForm } from '@modules/contact/client'
import { loadServiceLinks, loadServicePages } from '@modules/services'
import { loadPublicSiteSettings } from '@modules/settings'
import {
  ContactSection,
  PRIVACY_POLICY_PATH,
  SiteFooter,
  SiteHeader,
  whatsappUrl,
} from '@modules/site'
import { loadClosingSection } from '@modules/texts'
import type { ReactNode } from 'react'

type SiteLayoutProps = {
  readonly children: ReactNode
}

export default async function ServicesLayout({ children }: SiteLayoutProps) {
  return (
    <>
      <SiteHeader />
      <main>
        {children}
        <ContactSection texts={await loadClosingSection()}>
          <ContactForm
            whatsappHref={whatsappUrl(
              (await loadPublicSiteSettings()).whatsappNumber,
            )}
            privacyHref={PRIVACY_POLICY_PATH}
            servicePages={await loadServicePages()}
          />
        </ContactSection>
      </main>
      <SiteFooter services={await loadServiceLinks()} />
    </>
  )
}
