import { loadPublicSiteSettings } from '@modules/settings'
import { ArrowLabel, buttonStyles, Logo, StillHeader } from '@shared/ui'
import Link from 'next/link'

import { CONTACT_ANCHOR, SITE_CONTAINER, SITE_LINKS } from './siteLayout'
import { SiteLinkItem } from './SiteLinkItem'
import { SiteMenu } from './SiteMenu'

const NAV_LINK =
  'rounded-control px-1 py-2 text-[15px] font-medium text-content-primary/78 transition-colors hover:text-content-primary focus-visible:outline-2 focus-visible:outline-cyan-300'

/** Fixed glass bar of the public site. */
export const SiteHeader = async ({
  contactHref = `#${CONTACT_ANCHOR}`,
}: {
  /** Where Conversemos goes: the form on the page, or the Contacto page. */
  readonly contactHref?: string
} = {}) => {
  const contact = await loadPublicSiteSettings()
  return (
    <StillHeader>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-line-subtle bg-night-950/70 backdrop-blur-xl">
        <div
          className={`${SITE_CONTAINER} flex h-16 items-center justify-between gap-6 md:h-22`}
        >
          <Link
            href="/"
            aria-label="navike21, ir al inicio"
            className="rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
          >
            <Logo height={28} />
          </Link>
          <nav
            aria-label="Principal"
            className="hidden items-center gap-10 md:flex"
          >
            {SITE_LINKS.filter(
              (link) => link.kind === 'page' && link.menuOnly !== true,
            ).map((link) => (
              <SiteLinkItem key={link.href} link={link} className={NAV_LINK} />
            ))}
            <a href={contactHref} className={buttonStyles({ size: 'md' })}>
              <ArrowLabel size={16}>Conversemos</ArrowLabel>
            </a>
          </nav>
          <SiteMenu
            links={SITE_LINKS}
            contactHref={contactHref}
            whatsappLabel={contact.whatsappLabel}
            email={contact.email}
          />
        </div>
      </header>
    </StillHeader>
  )
}
