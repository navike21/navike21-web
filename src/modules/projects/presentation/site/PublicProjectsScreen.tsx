import 'server-only'
import { ScrollScenes, SITE_CONTAINER } from '@modules/site'
import { ArrowLabel, chipStyles, Glow } from '@shared/ui'
import Link from 'next/link'

import { PROJECT_CATEGORIES, type ProjectCategory } from '../../domain/project'
import { CATEGORY_LABELS } from '../projectLabels'
import {
  categoryFromParam,
  publicProjectsHref,
  type ProjectSearchParams,
} from '../projectSearchParams'
import { PublicProjectCard } from './PublicProjectCard'
import { loadProjectCards } from './publicProjectData'

type PublicProjectsScreenProps = {
  readonly searchParams: ProjectSearchParams
}

const FILTERS: readonly (ProjectCategory | null)[] = [
  null,
  ...PROJECT_CATEGORIES,
]

const CategoryFilters = ({
  active,
}: {
  readonly active: ProjectCategory | null
}) => (
  <nav
    aria-label="Filtrar por categoría"
    className="-mx-6 flex gap-2 overflow-x-auto px-6 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
  >
    {FILTERS.map((category) => (
      <Link
        key={category ?? 'all'}
        href={publicProjectsHref(category)}
        scroll={false}
        aria-current={category === active ? 'page' : undefined}
        className={chipStyles({ selected: category === active })}
      >
        {category ? CATEGORY_LABELS[category] : 'Todos'}
      </Link>
    ))}
  </nav>
)

const NextProjectCard = () => (
  <a
    href="#conversemos"
    className="group flex min-h-80 flex-col justify-end gap-3 rounded-card border border-dashed border-line-strong p-8 transition-colors hover:border-cyan-300/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300 md:p-10"
  >
    <p className="font-mono text-label text-cyan-300">Siguiente proyecto</p>
    <p className="font-display text-h3 font-semibold">¿El tuyo?</p>
    <p className="flex items-center gap-2 font-semibold text-cyan-300">
      <ArrowLabel size={18}>Conversemos</ArrowLabel>
    </p>
  </a>
)

/** Public list at /proyectos: only published projects. */
export const PublicProjectsScreen = async ({
  searchParams,
}: PublicProjectsScreenProps) => {
  const active = categoryFromParam(searchParams['categoria'])
  const cards = (await loadProjectCards()).filter(
    (card) => active === null || card.category === active,
  )
  const lead = cards.find((card) => card.featured) ?? null
  const rest = cards.filter((card) => card !== lead)

  return (
    <ScrollScenes>
      <section className="relative isolate overflow-x-clip pt-36 pb-16 md:pt-60 md:pb-25">
        <Glow color="violet" className="-top-60 -right-40 size-[900px]" />
        <Glow className="top-40 -left-80 size-[720px]" />
        <div
          data-hero-text=""
          className={`${SITE_CONTAINER} flex flex-col gap-14`}
        >
          <h1 className="max-w-5xl font-display text-h2 font-light md:text-h1 xl:text-title">
            Proyectos <span className="text-gradient-luminous">reales</span>,
            contados sin adornos.
          </h1>
          <CategoryFilters active={active} />
        </div>
      </section>
      <section aria-label="Proyectos" className="pb-24 md:pb-40">
        <div className={`${SITE_CONTAINER} flex flex-col gap-6 md:gap-8`}>
          {lead ? (
            <div data-reveal="">
              <PublicProjectCard card={lead} lead />
            </div>
          ) : null}
          {cards.length === 0 ? (
            <p className="text-body-lg text-content-secondary">
              {active
                ? 'Todavía no publicamos proyectos en esta categoría.'
                : 'Muy pronto vas a encontrar aquí nuestros proyectos.'}
            </p>
          ) : null}
          <div
            data-reveal-items=""
            className="grid gap-6 md:grid-cols-2 md:gap-8"
          >
            {rest.map((card) => (
              <PublicProjectCard key={card.id} card={card} />
            ))}
            <NextProjectCard />
          </div>
        </div>
      </section>
    </ScrollScenes>
  )
}
