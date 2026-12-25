import 'server-only'
import { SITE_CONTAINER } from '@modules/site'
import { ArrowLabel, Eyebrow } from '@shared/ui'
import Link from 'next/link'

import type { ProjectCategory } from '../../domain/project'
import { PublicProjectCard } from './PublicProjectCard'
import { loadProjectCards } from './publicProjectData'

type RelatedProjectSectionProps = {
  readonly category: ProjectCategory
}

/**
 * A published project of the same category, the featured one first. Shows
 * nothing while there is none.
 */
export const RelatedProjectSection = async ({
  category,
}: RelatedProjectSectionProps) => {
  const cards = (await loadProjectCards()).filter(
    (card) => card.category === category,
  )
  const card = cards.find((item) => item.featured) ?? cards[0]
  if (!card) return null

  return (
    <section aria-labelledby="related-project-title" className="py-24 md:py-40">
      <div className={`${SITE_CONTAINER} flex flex-col gap-12`}>
        <div
          data-reveal=""
          className="flex flex-wrap items-end justify-between gap-6"
        >
          <div className="flex flex-col gap-6">
            <Eyebrow>Proyecto relacionado</Eyebrow>
            <h2
              id="related-project-title"
              className="max-w-3xl font-display text-h2 font-light md:text-statement"
            >
              Así se ve en un{' '}
              <span className="text-gradient-luminous">negocio real</span>.
            </h2>
          </div>
          <Link
            href={card.href}
            className="flex items-center gap-2 font-semibold text-cyan-300 hover:underline"
          >
            <ArrowLabel size={18}>Ver el caso completo</ArrowLabel>
          </Link>
        </div>
        <PublicProjectCard card={card} lead />
      </div>
    </section>
  )
}
