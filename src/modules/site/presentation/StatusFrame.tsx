import type { PublicSiteSettings } from '@modules/settings'
import { buttonStyles, Glow, Logo } from '@shared/ui'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { COMPANY, mailtoUrl, whatsappUrl } from '../domain/siteInfo'
import { SITE_CONTAINER } from './siteLayout'
import { SocialLink } from './SocialLink'

const FOOTER_LINK =
  'text-content-secondary/80 transition-colors hover:text-content-primary'

const SOCIAL_LINK = `${FOOTER_LINK} grid size-9 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-cyan-300`

type StatusContact = Pick<
  PublicSiteSettings,
  'whatsappNumber' | 'email' | 'social'
>

type StatusFrameProps = {
  /** From Ajustes: the WhatsApp button, the email and the profiles. */
  readonly contact: StatusContact
  /** Shows "Conversemos" at the top right, on wide screens. */
  readonly withContactButton?: boolean
  /** Photo or other layers behind the content. */
  readonly background?: ReactNode
  readonly children: ReactNode
}

/** Shared page of the coming soon and maintenance screens. */
export const StatusFrame = ({
  contact,
  withContactButton = false,
  background,
  children,
}: StatusFrameProps) => (
  <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-night-950">
    {background}
    <div
      aria-hidden="true"
      data-intro="glows"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      <Glow
        color="violet"
        className="top-[300px] -left-[250px] size-[1100px]"
      />
      <Glow className="-top-[250px] -right-[160px] size-[800px]" />
    </div>
    <header
      data-intro="header"
      className={`${SITE_CONTAINER} flex h-16 items-center justify-between md:h-22`}
    >
      <Link
        href="/"
        aria-label="navike21, ir al inicio"
        className="rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
      >
        <Logo height={28} />
      </Link>
      {withContactButton ? (
        <a
          href={whatsappUrl(contact.whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${buttonStyles({ variant: 'secondary', size: 'lg' })} hidden bg-white/4 md:inline-flex`}
        >
          Conversemos
        </a>
      ) : null}
    </header>
    <main className="flex flex-1 items-center px-6 py-10 md:py-16">
      <div className="mx-auto flex w-full max-w-250 flex-col items-center gap-6 text-center md:gap-8">
        {children}
      </div>
    </main>
    <footer data-intro="footer" className={SITE_CONTAINER}>
      <div className="flex flex-col items-center gap-3 border-t border-white/8 py-5 text-note md:h-18 md:flex-row-reverse md:justify-between md:py-0">
        <ul className="flex flex-col items-center gap-3 md:flex-row md:gap-7">
          {contact.social.length > 0 ? (
            <li className="flex gap-1 md:gap-2">
              {contact.social.map((social) => (
                <SocialLink
                  key={social.network}
                  profile={social}
                  className={SOCIAL_LINK}
                  iconClassName="size-4.5"
                />
              ))}
            </li>
          ) : null}
          <li>
            <a href={mailtoUrl(contact.email)} className={FOOTER_LINK}>
              {contact.email}
            </a>
          </li>
        </ul>
        <p className="text-content-secondary/60">
          © {COMPANY.launchYear} {COMPANY.registeredName}
          <span className="hidden md:inline"> · {COMPANY.cities}</span>
        </p>
      </div>
    </footer>
  </div>
)
