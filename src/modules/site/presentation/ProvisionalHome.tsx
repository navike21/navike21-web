import { ArrowRightIcon, buttonStyles, Eyebrow } from '@shared/ui'
import Link from 'next/link'

import { SITE_CONTAINER, SITE_LINKS } from './siteLayout'

/**
 * The home page while Inicio is being built. Only reached outside the coming
 * soon period, which today means a team member who hid the status screen.
 */
export const ProvisionalHome = () => (
  <section
    className={`${SITE_CONTAINER} flex min-h-dvh flex-col justify-center gap-8 pt-28 pb-20`}
  >
    <Eyebrow>Portada provisional</Eyebrow>
    <h1 className="max-w-3xl font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.05] font-light tracking-[-0.02em]">
      La página de Inicio todavía está en construcción.
    </h1>
    <p className="max-w-xl text-[17px] leading-relaxed text-content-secondary">
      Mientras tanto, estas páginas ya se pueden revisar.
    </p>
    <div className="flex flex-wrap gap-3">
      {SITE_LINKS.filter((link) => link.kind === 'page').map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={buttonStyles({ variant: 'secondary' })}
        >
          {link.label}
          <ArrowRightIcon width={16} height={16} aria-hidden="true" />
        </Link>
      ))}
    </div>
  </section>
)
