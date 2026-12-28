import 'server-only'
import { loadPublicSiteSettings } from '@modules/settings'
import { Logo } from '@shared/ui'
import type { Route } from 'next'
import Link from 'next/link'
import { connection } from 'next/server'
import type { ReactNode } from 'react'

import { PRIVACY_POLICY_PATH } from '../domain/privacyPolicy'
import {
  COMPANY,
  mailtoUrl,
  SERVICE_NAMES,
  whatsappUrl,
} from '../domain/siteInfo'
import { FooterMotion } from './FooterMotion'
import { SITE_CONTAINER, SITE_LINKS } from './siteLayout'
import { SiteLinkItem } from './SiteLinkItem'
import { SocialLink } from './SocialLink'

const ITEM = 'text-body text-content-secondary'

/* A line grows under the link on hover and focus, from left to right. */
const LINK_MOTION = [
  'rounded-sm bg-[linear-gradient(var(--color-cyan-300),var(--color-cyan-300))] bg-size-[0%_1px] bg-left-bottom bg-no-repeat pb-0.5',
  'transition-[color,background-size] duration-(--duration-sheen) ease-out-soft',
  'hover:bg-size-[100%_1px] hover:text-content-primary focus-visible:bg-size-[100%_1px] focus-visible:text-content-primary',
  'motion-reduce:transition-colors',
].join(' ')

const LINK = `${ITEM} ${LINK_MOTION}`

/* Icon links: only the color changes, so nothing moves around them. */
const SOCIAL = [
  'grid size-10 place-items-center rounded-full text-content-secondary',
  'transition-colors duration-(--duration-sheen) ease-out-soft hover:text-content-primary',
  'focus-visible:text-content-primary focus-visible:outline-2 focus-visible:outline-cyan-300',
].join(' ')

/** A service in the footer: its name and its page. */
type FooterService = {
  readonly name: string
  readonly href: Route<`/servicios/${string}`> | Route<'/servicios'>
}

/* Until the services load, each name still leads to the list of services. */
const FALLBACK_SERVICES: readonly FooterService[] = SERVICE_NAMES.map(
  (name) => ({ name, href: '/servicios' }),
)

type FooterColumnProps = {
  readonly title: string
  readonly children: ReactNode
}

const FooterColumn = ({ title, children }: FooterColumnProps) => (
  <div className="flex flex-col gap-5">
    <h2 data-footer="item" className="font-mono text-label text-cyan-300">
      {title}
    </h2>
    <ul className="flex flex-col gap-3.5">{children}</ul>
  </div>
)

const LIMA_YEAR = new Intl.DateTimeFormat('es-PE', {
  year: 'numeric',
  timeZone: 'America/Lima',
})

type SiteFooterProps = {
  /** The four services with their pages, in order. */
  readonly services?: readonly FooterService[]
}

export const SiteFooter = async ({
  services = FALLBACK_SERVICES,
}: SiteFooterProps = {}) => {
  await connection()
  const contact = await loadPublicSiteSettings()
  const year = LIMA_YEAR.format(new Date())
  return (
    <footer className="bg-[#070b17] pt-24 pb-10">
      <FooterMotion>
        <span
          data-footer="line"
          aria-hidden="true"
          className="absolute inset-x-0 -top-24 h-px bg-line-subtle"
        />
        <div className={`${SITE_CONTAINER} flex flex-col gap-16`}>
          <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
            <div data-footer="item" className="flex flex-col gap-5">
              <Logo height={28} />
              <p className="max-w-80 text-body text-content-tertiary">
                Software, diseño y marketing. {COMPANY.origin}
              </p>
            </div>
            <div className="grid gap-12 sm:grid-cols-3 lg:gap-24">
              <FooterColumn title="Servicios">
                {services.map((service) => (
                  <li key={service.name} data-footer="item">
                    <Link href={service.href} className={LINK}>
                      {service.name}
                    </Link>
                  </li>
                ))}
              </FooterColumn>
              <FooterColumn title="navike21">
                {SITE_LINKS.map((link) => (
                  <li key={link.href} data-footer="item">
                    <SiteLinkItem link={link} className={LINK} />
                  </li>
                ))}
              </FooterColumn>
              <FooterColumn title="Conversemos">
                <li data-footer="item">
                  <a
                    href={whatsappUrl(contact.whatsappNumber)}
                    className={LINK}
                  >
                    WhatsApp {contact.whatsappLabel}
                  </a>
                </li>
                <li data-footer="item">
                  <a href={mailtoUrl(contact.email)} className={LINK}>
                    {contact.email}
                  </a>
                </li>
                <li data-footer="item" className={ITEM}>
                  {contact.city}
                </li>
                {contact.hoursLines.map((line) => (
                  <li key={line} data-footer="item" className={ITEM}>
                    {line}
                  </li>
                ))}
                {contact.social.length > 0 ? (
                  <li data-footer="item" className="-ml-2.5 flex pt-1">
                    {contact.social.map((profile) => (
                      <SocialLink
                        key={profile.network}
                        profile={profile}
                        className={SOCIAL}
                      />
                    ))}
                  </li>
                ) : null}
              </FooterColumn>
            </div>
          </div>
          <div
            data-footer="item"
            className="flex flex-col gap-3 border-t border-line-subtle pt-8 text-note text-content-tertiary sm:flex-row sm:justify-between"
          >
            <p>
              © {year} {COMPANY.legalName} · {contact.city}
            </p>
            <Link
              href={PRIVACY_POLICY_PATH}
              className={`${LINK_MOTION} self-start`}
            >
              Política de privacidad
            </Link>
          </div>
        </div>
      </FooterMotion>
    </footer>
  )
}
