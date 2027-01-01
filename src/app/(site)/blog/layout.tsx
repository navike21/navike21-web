import { blogServicePages } from '@modules/blog'
import { ContactForm } from '@modules/contact/client'
import { loadServiceLinks } from '@modules/services'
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

type BlogLayoutProps = {
  readonly children: ReactNode
}

/** The blog and its entries end in Conversemos, with the entry's service picked. */
export default async function BlogLayout({ children }: BlogLayoutProps) {
  const [closing, settings, services] = await Promise.all([
    loadClosingSection(),
    loadPublicSiteSettings(),
    loadServiceLinks(),
  ])
  return (
    <>
      <SiteHeader />
      <main>
        {children}
        <ContactSection texts={closing}>
          <ContactForm
            whatsappHref={whatsappUrl(settings.whatsappNumber)}
            privacyHref={PRIVACY_POLICY_PATH}
            servicePages={blogServicePages()}
          />
        </ContactSection>
      </main>
      <SiteFooter services={services} />
    </>
  )
}
