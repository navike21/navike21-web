import { Eyebrow, Glow } from '@shared/ui'
import type { ReactNode } from 'react'

import { mailtoUrl, SITE_CONTACT, whatsappUrl } from '../domain/siteInfo'
import { CONTACT_ANCHOR, SITE_CONTAINER } from './siteLayout'

type ContactLineProps = {
  readonly label: string
  readonly value: string
  readonly href: string
}

const ContactLine = ({ label, value, href }: ContactLineProps) => (
  <div className="flex flex-col gap-1.5">
    <dt className="font-mono text-xs tracking-[0.5px] text-content-tertiary uppercase">
      {label}
    </dt>
    <dd>
      <a
        href={href}
        className="font-display text-h4 font-medium text-content-primary transition-colors hover:text-cyan-300"
      >
        {value}
      </a>
    </dd>
  </div>
)

/** Closing section of every public page: contact details and the form. */
type ContactSectionProps = {
  /** The contact form; it lives in the contact module. */
  readonly children: ReactNode
}

export const ContactSection = ({ children }: ContactSectionProps) => (
  <section
    id={CONTACT_ANCHOR}
    aria-labelledby="contact-title"
    className="relative isolate scroll-mt-24 overflow-hidden bg-night-950 py-24 md:py-40"
  >
    <Glow
      className="top-1/2 -left-60 size-[720px] -translate-y-1/2"
      color="violet"
    />
    <Glow className="-right-40 -bottom-60 size-[640px]" />
    <div
      className={`${SITE_CONTAINER} grid items-center gap-16 lg:grid-cols-[1fr_600px] lg:gap-24`}
    >
      <div className="flex flex-col gap-7">
        <Eyebrow>¿Quieres algo así?</Eyebrow>
        <h2
          id="contact-title"
          className="font-display text-h2 font-light md:text-statement"
        >
          ¿<span className="text-gradient-luminous">Conversamos</span>?
        </h2>
        <p className="max-w-115 text-body-lg text-content-secondary">
          Cuéntanos de tu negocio y lo que quieres lograr. Te respondemos con
          claridad desde el primer mensaje.
        </p>
        <dl className="flex flex-col gap-6 pt-4">
          <ContactLine
            label="WhatsApp"
            value={SITE_CONTACT.whatsappLabel}
            href={whatsappUrl(SITE_CONTACT.whatsappNumber)}
          />
          <ContactLine
            label="Correo"
            value={SITE_CONTACT.email}
            href={mailtoUrl(SITE_CONTACT.email)}
          />
        </dl>
      </div>
      <div className="flex flex-col gap-6 rounded-[28px] border border-line-base bg-night-900/82 p-8 backdrop-blur-xl md:p-10">
        <div className="flex flex-col gap-1.5">
          <h3 className="font-display text-h4 font-semibold">Escríbenos</h3>
          <p className="text-note text-content-tertiary">
            Te respondemos en horario de atención.
          </p>
        </div>
        {children}
      </div>
    </div>
  </section>
)
