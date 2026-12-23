import type { PublicSiteSettings } from '@modules/settings'
import { ArrowRightIcon, buttonStyles, Eyebrow, Glow } from '@shared/ui'
import type { ReactNode } from 'react'

import { whatsappUrl } from '../../domain/siteInfo'
import { INTRO_PENDING_SCRIPT } from '../ComingSoonMotion'
import { ContactDetails, FormCard } from '../ContactSection'
import { HighlightedText, highlightParts } from '../home/highlight'
import { PageMotion } from '../scroll/PageMotion'
import { RisingWords } from '../scroll/RisingWords'
import { CONTACT_ANCHOR, SITE_CONTAINER } from '../siteLayout'

type Item = { readonly title: string; readonly text: string }

export type ContactScreenProps = {
  readonly hero: { readonly title: string; readonly text: string }
  readonly form: { readonly title: string; readonly note: string }
  readonly next: { readonly title: string; readonly items: readonly Item[] }
  readonly contact: PublicSiteSettings
  /** The contact form; it lives in the contact module. */
  readonly children: ReactNode
}

const pad = (value: number): string => String(value).padStart(2, '0')

/** 01 · Contacto: every way to reach us beside the form. */
const Hero = ({
  hero,
  form,
  contact,
  children,
}: Omit<ContactScreenProps, 'next'>) => (
  <section
    id={CONTACT_ANCHOR}
    aria-labelledby="contact-page-title"
    className="relative isolate scroll-mt-24 overflow-hidden pt-36 pb-24 md:pt-60 md:pb-40"
  >
    <div data-intro="glows" aria-hidden="true" className="-z-10">
      <Glow color="violet" className="top-50 -left-100 size-[1200px]" />
      <Glow className="-top-75 left-225 size-[900px]" />
    </div>
    <div
      className={`${SITE_CONTAINER} grid items-start gap-16 lg:grid-cols-[1fr_600px] lg:gap-24`}
    >
      <div className="flex flex-col gap-7">
        <div data-intro="eyebrow">
          <Eyebrow>Contacto</Eyebrow>
        </div>
        <h1
          id="contact-page-title"
          className="font-display text-[48px] leading-[1.06] font-light tracking-[-1.5px] md:text-h1"
        >
          {highlightParts(hero.title, ['Conversemos']).map((part) => (
            <RisingWords
              key={`${part.highlighted}-${part.text}`}
              text={part.text}
              {...(part.highlighted
                ? { className: 'text-gradient-luminous' }
                : {})}
            />
          ))}
        </h1>
        <p
          data-intro="lead"
          className="max-w-115 text-body-lg text-content-secondary"
        >
          {hero.text}
        </p>
        <div data-intro="lead" className="flex flex-col gap-7">
          <ContactDetails contact={contact} />
          <a
            href={whatsappUrl(contact.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonStyles({ variant: 'secondary', size: 'lg' })} self-start bg-white/4`}
          >
            Escríbenos por WhatsApp
            <ArrowRightIcon width={20} height={20} />
          </a>
          {contact.city === '' ? null : (
            <div className="flex flex-col gap-1.5">
              <p className="font-mono text-xs tracking-[0.5px] text-content-tertiary uppercase">
                Desde
              </p>
              <p className="font-display text-h4 font-medium">{contact.city}</p>
            </div>
          )}
        </div>
      </div>
      <div data-intro="lead">
        <FormCard title={form.title} note={form.note}>
          {children}
        </FormCard>
      </div>
    </div>
  </section>
)

/** 02 · Qué pasa después: the three steps after the first message. */
const Next = ({ next }: { readonly next: ContactScreenProps['next'] }) => (
  <section className="bg-surface-light py-24 text-content-on-light md:py-35">
    <div className={`${SITE_CONTAINER} flex flex-col gap-12 md:gap-14`}>
      <div data-reveal="" className="flex flex-col gap-7">
        <Eyebrow tone="light">Qué pasa después</Eyebrow>
        <h2 className="max-w-225 font-display text-[40px] leading-[1.06] font-light tracking-[-1.5px] md:text-h1">
          <HighlightedText
            text={next.title}
            phrases={['sin letra chica.', 'sin letra chica']}
            tone="light"
          />
        </h2>
      </div>
      <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
        {next.items.map((item, index) => (
          <li
            key={item.title}
            data-reveal=""
            className="flex flex-col gap-3.5 rounded-card border border-charcoal-900/8 bg-white px-7 py-8"
          >
            <span className="font-mono text-label text-cyan-700">
              {pad(index + 1)}
            </span>
            <h3 className="font-display text-h4 font-semibold">{item.title}</h3>
            <p className="text-body text-gray-600">{item.text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
)

/** /contacto: how to reach us, the form and what happens next. */
export const ContactScreen = ({ next, ...hero }: ContactScreenProps) => (
  <PageMotion>
    {/* oxlint-disable-next-line react/no-danger -- fixed inline script, no user input */}
    <script dangerouslySetInnerHTML={{ __html: INTRO_PENDING_SCRIPT }} />
    <Hero {...hero} />
    <Next next={next} />
  </PageMotion>
)
