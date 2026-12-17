import 'server-only'
import { requireUser } from '@modules/auth'
import { getMediaCatalog, type MediaAsset } from '@modules/media'
import { PlusIcon, SubmitButton } from '@shared/ui'
import Link from 'next/link'

import {
  listProjects,
  type ProjectSummary,
} from '../application/projectUseCases'
import { getProjectDeps } from '../composition'
import { cardMediaIdOf, formatYears } from '../domain/project'
import { createProjectAction } from './projectActions'
import { formatUpdatedAt } from './projectLabels'
import {
  buildProjectsHref,
  parseProjectSearchParams,
  STATUS_FILTERS,
  type ProjectFilters,
  type ProjectSearchParams,
  type StatusFilter,
} from './projectSearchParams'
import { ProjectsFiltersBar } from './ProjectsFilters'
import { ProjectsTable, type ProjectRow } from './ProjectsTable'

const STATUS_TAB_LABELS: Record<StatusFilter, string> = {
  all: 'Todos',
  published: 'Publicados',
  draft: 'Borradores',
}

const matchesFilters = (
  project: ProjectSummary,
  filters: ProjectFilters,
): boolean => {
  const term = filters.search.trim().toLowerCase()
  return (
    (filters.status === 'all' || project.status === filters.status) &&
    (filters.category === null || project.category === filters.category) &&
    (term === '' ||
      project.title.toLowerCase().includes(term) ||
      project.client.toLowerCase().includes(term))
  )
}

const toRow = (
  project: ProjectSummary,
  media: ReadonlyMap<string, MediaAsset>,
  now: Date,
): ProjectRow => {
  const imageId = cardMediaIdOf(project)
  const image = imageId ? media.get(imageId) : undefined
  return {
    id: project.id,
    title: project.title,
    subtitle: [project.workType, formatYears(project)]
      .filter(Boolean)
      .join(' · '),
    category: project.category,
    isPublished: project.status === 'published',
    hasUnpublishedChanges: project.hasUnpublishedChanges,
    featured: project.featured,
    updatedLabel: formatUpdatedAt(project.updatedAt, now),
    image: image
      ? {
          url: image.url,
          alt: image.altText,
          width: image.width,
          height: image.height,
        }
      : null,
  }
}

export const ProjectsScreen = async ({
  searchParams,
}: {
  readonly searchParams: ProjectSearchParams
}) => {
  await requireUser()
  const filters = parseProjectSearchParams(searchParams)
  const projects = await listProjects(getProjectDeps())
  const mediaIds = projects.flatMap((project) => {
    const id = cardMediaIdOf(project)
    return id ? [id] : []
  })
  const media = new Map(
    (await getMediaCatalog().findByIds(mediaIds)).map((asset) => [
      asset.id,
      asset,
    ]),
  )
  const now = new Date()
  const visible = projects.filter((project) => matchesFilters(project, filters))
  const counts: Record<StatusFilter, number> = {
    all: projects.length,
    published: projects.filter((project) => project.status === 'published')
      .length,
    draft: projects.filter((project) => project.status === 'draft').length,
  }
  const featured = projects.filter((project) => project.featured).length
  const isUnfiltered =
    filters.status === 'all' &&
    filters.category === null &&
    filters.search === ''

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="font-mono text-admin-label text-content-tertiary uppercase">
            Contenido
          </p>
          <h1 className="font-display text-admin-title font-light">
            Proyectos
          </h1>
          <p className="text-admin-body text-content-secondary">
            Lo que publiques aquí aparece en la página Proyectos y en cada caso
            de estudio. Los destacados se muestran en Inicio en el orden de esta
            lista.
          </p>
        </div>
        <form action={createProjectAction}>
          <SubmitButton pendingLabel="Creando…">
            <PlusIcon />
            Nuevo proyecto
          </SubmitButton>
        </form>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Estado" className="flex gap-6">
          {STATUS_FILTERS.map((status) => {
            const isActive = filters.status === status
            return (
              <Link
                key={status}
                href={buildProjectsHref({ ...filters, status })}
                aria-current={isActive ? 'page' : undefined}
                className={`border-b-2 pb-2 text-admin-body ${
                  isActive
                    ? 'border-line-focus text-content-primary'
                    : 'border-transparent text-content-secondary hover:text-content-primary'
                }`}
              >
                {STATUS_TAB_LABELS[status]} · {counts[status]}
              </Link>
            )
          })}
        </nav>
        <ProjectsFiltersBar filters={filters} />
      </div>

      <div className="overflow-x-auto rounded-card border border-line-subtle bg-surface-panel">
        {visible.length === 0 ? (
          <p className="px-6 py-10 text-center text-admin-body text-content-secondary">
            {projects.length === 0
              ? 'Todavía no hay proyectos. Crea el primero.'
              : 'Ningún proyecto coincide con la búsqueda.'}
          </p>
        ) : (
          <ProjectsTable
            key={visible.map((project) => project.id).join(',')}
            rows={visible.map((project) => toRow(project, media, now))}
            canReorder={isUnfiltered}
          />
        )}
        <div className="flex flex-wrap justify-between gap-4 border-t border-line-subtle px-5 py-3 text-admin-small text-content-tertiary">
          <span>
            {projects.length} {projects.length === 1 ? 'proyecto' : 'proyectos'}{' '}
            · {featured} {featured === 1 ? 'destacado' : 'destacados'} en Inicio
          </span>
          <span>
            {isUnfiltered
              ? 'Arrastra una fila o usa las flechas para cambiar el orden'
              : 'Quita los filtros para cambiar el orden'}
          </span>
        </div>
      </div>
    </div>
  )
}
