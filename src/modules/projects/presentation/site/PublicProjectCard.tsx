import { ArrowLabel, SharedElement } from '@shared/ui'
import Image from 'next/image'
import Link from 'next/link'

import { CoverLogo } from './CoverLogo'
import type { PublicProjectCard as Card } from './publicProjectView'

type PublicProjectCardProps = {
  readonly card: Card
  /** The wide card at the top of the list. */
  readonly lead?: boolean
}

export const PublicProjectCard = ({
  card,
  lead = false,
}: PublicProjectCardProps) => (
  <Link
    href={card.href}
    className="group flex flex-col overflow-hidden rounded-card border border-line-subtle bg-night-900 transition-colors hover:border-line-base focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300"
  >
    <div className="relative aspect-8/5 overflow-hidden bg-night-800">
      {card.image ? (
        <SharedElement kind="project-cover" id={card.id}>
          <Image
            src={card.image.url}
            alt={card.image.alt}
            fill
            sizes={
              lead
                ? '(min-width: 1440px) 1200px, 100vw'
                : '(min-width: 1024px) 600px, 100vw'
            }
            priority={lead}
            className="object-cover transition-transform duration-(--duration-sheen) ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none"
          />
        </SharedElement>
      ) : null}
      <SharedElement kind="project-logo" id={card.id}>
        <CoverLogo logo={card.logo} />
      </SharedElement>
    </div>
    <div
      className={`flex flex-col gap-3 ${lead ? 'p-8 md:p-10' : 'p-6 md:p-8'}`}
    >
      {card.label === '' ? null : (
        <p className="font-mono text-label text-cyan-300">{card.label}</p>
      )}
      <h2
        className={`flex items-center gap-3 font-display font-semibold ${lead ? 'text-h3' : 'text-h4'}`}
      >
        <ArrowLabel arrowClassName="size-5 text-cyan-300">
          {card.title}
        </ArrowLabel>
      </h2>
      <p className="max-w-115 text-body text-content-secondary">
        {card.summary}
      </p>
    </div>
  </Link>
)
