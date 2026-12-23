'use client'

import {
  Alert,
  IconButton,
  OrderControls,
  StarIcon,
  StatusChip,
  useReorder,
} from '@shared/ui'
import type { Route } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import type { ProjectCategory } from '../domain/project'
import { reorderProjectsAction, setFeaturedAction } from './projectActions'
import { CATEGORY_LABELS } from './projectLabels'

export type ProjectRow = {
  readonly id: string
  readonly title: string
  readonly subtitle: string
  readonly category: ProjectCategory
  readonly isPublished: boolean
  readonly hasUnpublishedChanges: boolean
  readonly featured: boolean
  readonly updatedLabel: string
  readonly image: {
    readonly url: string
    readonly alt: string
    readonly width: number
    readonly height: number
  } | null
}

const headerClassName =
  'px-4 py-3 text-left font-mono text-admin-label font-medium text-content-tertiary uppercase'

const editHref = (id: string): Route<`/admin/proyectos/${string}`> =>
  `/admin/proyectos/${id}`

const ProjectCard = ({ row }: { readonly row: ProjectRow }) => (
  <Link
    href={editHref(row.id)}
    className="flex items-center gap-4 hover:text-content-accent"
  >
    {row.image ? (
      <Image
        src={row.image.url}
        alt=""
        width={row.image.width}
        height={row.image.height}
        sizes="72px"
        className="h-12 w-18 shrink-0 rounded-control object-cover"
      />
    ) : (
      <span className="h-12 w-18 shrink-0 rounded-control bg-gradient-brand opacity-40" />
    )}
    <span className="flex flex-col">
      <span className="text-admin-body font-medium">{row.title}</span>
      <span className="text-admin-small text-content-secondary">
        {row.subtitle}
      </span>
    </span>
  </Link>
)

const FeaturedStar = ({ row }: { readonly row: ProjectRow }) => (
  <form action={setFeaturedAction}>
    <input type="hidden" name="id" value={row.id} />
    <input type="hidden" name="featured" value={String(!row.featured)} />
    <IconButton
      type="submit"
      label={`Destacar ${row.title} en Inicio`}
      aria-pressed={row.featured}
      disabled={!row.isPublished}
      title={
        row.isPublished ? undefined : 'Publica el proyecto para destacarlo'
      }
    >
      <StarIcon
        fill={row.featured ? 'currentColor' : 'none'}
        className={row.featured ? 'text-status-warning' : undefined}
      />
    </IconButton>
  </form>
)

const ProjectCells = ({ row }: { readonly row: ProjectRow }) => (
  <>
    <td className="px-4 py-4">
      <ProjectCard row={row} />
    </td>
    <td className="px-4 py-4">
      <span className="rounded-control border border-line-base px-2.5 py-1 text-admin-small">
        {CATEGORY_LABELS[row.category]}
      </span>
    </td>
    <td className="px-4 py-4">
      <div className="flex flex-col items-start gap-1">
        <StatusChip
          tone={row.isPublished ? 'success' : 'neutral'}
          label={row.isPublished ? 'Publicado' : 'Borrador'}
        />
        {row.hasUnpublishedChanges ? (
          <span className="text-admin-small text-status-warning">
            Cambios sin publicar
          </span>
        ) : null}
      </div>
    </td>
    <td className="px-4 py-4">
      <FeaturedStar row={row} />
    </td>
    <td className="px-4 py-4 text-admin-body text-content-secondary">
      {row.updatedLabel}
    </td>
  </>
)

type ProjectsTableProps = {
  readonly rows: readonly ProjectRow[]
  /** Reordering only makes sense on the full, unfiltered list. */
  readonly canReorder: boolean
}

export const ProjectsTable = ({ rows, canReorder }: ProjectsTableProps) => {
  const { order, dragged, problem, moveBy, dragProps } = useReorder(
    rows.map((row) => row.id),
    reorderProjectsAction,
  )
  const byId = new Map(rows.map((row) => [row.id, row]))

  return (
    <>
      {problem ? <Alert tone="error">{problem}</Alert> : null}
      <table className="w-full min-w-[880px] border-collapse">
        <thead className="bg-surface-field">
          <tr>
            <th scope="col" className={`${headerClassName} w-24`}>
              <span className="sr-only">Orden</span>
            </th>
            <th scope="col" className={headerClassName}>
              Proyecto
            </th>
            <th scope="col" className={headerClassName}>
              Categoría
            </th>
            <th scope="col" className={headerClassName}>
              Estado
            </th>
            <th scope="col" className={headerClassName}>
              Destacado
            </th>
            <th scope="col" className={headerClassName}>
              Actualizado
            </th>
          </tr>
        </thead>
        <tbody>
          {order.map((id, index) => {
            const row = byId.get(id)
            if (!row) return null
            return (
              <tr
                key={row.id}
                {...(canReorder ? dragProps(row.id) : {})}
                className={`border-t border-line-subtle ${dragged === row.id ? 'opacity-50' : ''}`}
              >
                <td className="px-4 py-4">
                  {canReorder ? (
                    <OrderControls
                      title={row.title}
                      isFirst={index === 0}
                      isLast={index === order.length - 1}
                      onMove={(offset) => moveBy(row.id, offset)}
                    />
                  ) : null}
                </td>
                <ProjectCells row={row} />
              </tr>
            )
          })}
        </tbody>
      </table>
    </>
  )
}
