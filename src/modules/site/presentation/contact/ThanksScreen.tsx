import { ArrowRightIcon, buttonStyles, CheckIcon, Glow } from '@shared/ui'
import Link from 'next/link'

import { INTRO_PENDING_SCRIPT } from '../ComingSoonMotion'
import { highlightParts } from '../home/highlight'
import { PageMotion } from '../scroll/PageMotion'
import { RisingWords } from '../scroll/RisingWords'
import { SITE_CONTAINER } from '../siteLayout'

export type ThanksScreenProps = {
  readonly title: string
  readonly text: string
  readonly whatsappHref: string
}

/** /gracias: the message arrived; back home or straight to WhatsApp. */
export const ThanksScreen = ({
  title,
  text,
  whatsappHref,
}: ThanksScreenProps) => (
  <PageMotion>
    {/* oxlint-disable-next-line react/no-danger -- fixed inline script, no user input */}
    <script dangerouslySetInnerHTML={{ __html: INTRO_PENDING_SCRIPT }} />
    <section className="relative isolate flex min-h-svh items-center overflow-hidden pt-28 pb-20">
      <div data-intro="glows" aria-hidden="true" className="-z-10">
        <Glow color="violet" className="top-75 -left-50 size-[1100px]" />
        <Glow className="-top-62 left-200 size-[800px]" />
      </div>
      <div
        className={`${SITE_CONTAINER} flex flex-col items-center gap-7 text-center`}
      >
        <span
          data-intro="eyebrow"
          aria-hidden="true"
          className="grid size-18 place-items-center rounded-full bg-gradient-button"
        >
          <CheckIcon width={32} height={32} />
        </span>
        <h1 className="max-w-250 font-display text-[44px] leading-[1.02] font-light tracking-[-1.5px] md:text-[80px] md:leading-[0.98] md:tracking-[-4px]">
          {highlightParts(title, ['Gracias,', 'Gracias']).map((part) => (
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
          className="max-w-140 text-body text-content-secondary md:text-body-lg"
        >
          {text}
        </p>
        <div data-intro="lead" className="flex flex-col gap-4 pt-3 sm:flex-row">
          <Link href="/" className={buttonStyles({ size: 'lg' })}>
            Volver al inicio
            <ArrowRightIcon width={20} height={20} />
          </Link>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonStyles({ variant: 'secondary', size: 'lg' })} bg-white/4`}
          >
            Escribir por WhatsApp
          </a>
        </div>
      </div>
    </section>
  </PageMotion>
)
