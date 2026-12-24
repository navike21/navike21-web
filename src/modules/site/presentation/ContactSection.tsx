import {
  loadPublicSiteSettings,
  type PublicSiteSettings,
} from '@modules/settings'
import { Eyebrow, Glow } from '@shared/ui'
import type { ReactNode } from 'react'

import { mailtoUrl, whatsappUrl } from '../domain/siteInfo'
import { HighlightedText } from './home/highlight'
import { LightUpWords } from './scroll/LightUpWords'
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

/** WhatsApp, correo and horario, from Ajustes del sitio. */
export const ContactDetails = ({
  contact,
}: {
  readonly contact: PublicSiteSettings
}) => (
  <dl className="flex flex-col gap-6 pt-4">
    <ContactLine
      label="WhatsApp"
      value={contact.whatsappLabel}
      href={whatsappUrl(contact.whatsappNumber)}
    />
    <ContactLine
      label="Correo"
      value={contact.email}
      href={mailtoUrl(contact.email)}
    />
    {contact.hoursLines.length > 0 ? (
      <div className="flex flex-col gap-1.5">
        <dt className="font-mono text-xs tracking-[0.5px] text-content-tertiary uppercase">
          Horario
        </dt>
        {contact.hoursLines.map((line) => (
          <dd key={line} className="text-body-lg text-content-secondary">
            {line}
          </dd>
        ))}
      </div>
    ) : null}
  </dl>
)

/** The glass card that holds the contact form. */
export const FormCard = ({
  title,
  note,
  children,
}: {
  readonly title: string
  readonly note: string
  readonly children: ReactNode
}) => (
  <div className="flex flex-col gap-6 rounded-[28px] border border-line-base bg-night-900/82 p-8 backdrop-blur-xl md:p-10">
    <div className="flex flex-col gap-1.5">
      <h3 className="font-display text-h4 font-semibold">{title}</h3>
      <p className="text-note text-content-tertiary">{note}</p>
    </div>
    {children}
  </div>
)

/** The section's words, edited in the gestor under Textos de páginas · Contacto. */
export type ContactSectionTexts = {
  readonly eyebrow: string
  /** The title split around the word drawn with the gradient. */
  readonly title: {
    readonly before: string
    readonly word: string
    readonly after: string
  }
  readonly text: string
  readonly formTitle: string
  readonly formNote: string
}

/** Closing section of every public page: contact details and the form. */
type ContactSectionProps = {
  readonly texts: ContactSectionTexts
  /** The contact form; it lives in the contact module. */
  readonly children: ReactNode
}

export const ContactSection = async ({
  texts,
  children,
}: ContactSectionProps) => {
  const contact = await loadPublicSiteSettings()
  return (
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
          <Eyebrow>{texts.eyebrow}</Eyebrow>
          <h2
            id="contact-title"
            className="font-display text-h2 font-light md:text-statement"
          >
            <LightUpWords>
              <HighlightedText
                text={`${texts.title.before}${texts.title.word}${texts.title.after}`}
                phrases={[texts.title.word]}
                byWord
              />
            </LightUpWords>
          </h2>
          <p className="max-w-115 text-body-lg text-content-secondary">
            {texts.text}
          </p>
          <ContactDetails contact={contact} />
        </div>
        <FormCard title={texts.formTitle} note={texts.formNote}>
          {children}
        </FormCard>
      </div>
    </section>
  )
}
