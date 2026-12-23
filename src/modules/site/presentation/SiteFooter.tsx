import 'server-only'
import { loadPublicSiteSettings } from '@modules/settings'
import { Logo } from '@shared/ui'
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
import { SITE_CONTAINER, SITE_LINKS } from './siteLayout'
import { SiteLinkItem } from './SiteLinkItem'

const ITEM = 'text-body text-content-secondary'
const LINK = `${ITEM} transition-colors hover:text-content-primary`

type FooterColumnProps = {
  readonly title: string
  readonly children: ReactNode
}

const FooterColumn = ({ title, children }: FooterColumnProps) => (
  <div className="flex flex-col gap-5">
    <h2 className="font-mono text-label text-cyan-300">{title}</h2>
    <ul className="flex flex-col gap-3.5">{children}</ul>
  </div>
)

const LIMA_YEAR = new Intl.DateTimeFormat('es-PE', {
  year: 'numeric',
  timeZone: 'America/Lima',
})

export const SiteFooter = async () => {
  await connection()
  const contact = await loadPublicSiteSettings()
  const year = LIMA_YEAR.format(new Date())
  return (
    <footer className="border-t border-line-subtle bg-[#070b17] pt-24 pb-10">
      <div className={`${SITE_CONTAINER} flex flex-col gap-16`}>
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          <div className="flex flex-col gap-5">
            <Logo height={28} />
            <p className="max-w-80 text-body text-content-tertiary">
              Software, diseño y marketing. {COMPANY.origin}
            </p>
          </div>
          <div className="grid gap-12 sm:grid-cols-3 lg:gap-24">
            <FooterColumn title="Servicios">
              {SERVICE_NAMES.map((name) => (
                <li key={name} className={ITEM}>
                  {name}
                </li>
              ))}
            </FooterColumn>
            <FooterColumn title="navike21">
              {SITE_LINKS.map((link) => (
                <li key={link.href}>
                  <SiteLinkItem link={link} className={LINK} />
                </li>
              ))}
            </FooterColumn>
            <FooterColumn title="Conversemos">
              <li>
                <a href={whatsappUrl(contact.whatsappNumber)} className={LINK}>
                  WhatsApp {contact.whatsappLabel}
                </a>
              </li>
              <li>
                <a href={mailtoUrl(contact.email)} className={LINK}>
                  {contact.email}
                </a>
              </li>
              <li className={ITEM}>{contact.city}</li>
              {contact.hoursLines.map((line) => (
                <li key={line} className={ITEM}>
                  {line}
                </li>
              ))}
              {contact.social.map((profile) => (
                <li key={profile.network}>
                  <a
                    href={profile.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={LINK}
                  >
                    {profile.label}
                  </a>
                </li>
              ))}
            </FooterColumn>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-line-subtle pt-8 text-note text-content-tertiary sm:flex-row sm:justify-between">
          <p>
            © {year} {COMPANY.legalName} · {contact.city}
          </p>
          <Link
            href={PRIVACY_POLICY_PATH}
            className="transition-colors hover:text-content-primary"
          >
            Política de privacidad
          </Link>
        </div>
      </div>
    </footer>
  )
}
