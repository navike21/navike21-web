import { ContactSection, SiteFooter, SiteHeader } from '@modules/site'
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
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  )
}
