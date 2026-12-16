'use client'

import {
  Alert,
  ArrowDownIcon,
  ArrowUpIcon,
  GripIcon,
  StarIcon,
  StatusChip,
} from '@shared/ui'
import type { Route } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type DragEvent } from 'react'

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

const move = (
  ids: readonly string[],
  from: number,
  to: number,
): readonly string[] => {
  const next = [...ids]
  const [moved] = next.splice(from, 1)
  if (moved !== undefined) next.splice(to, 0, moved)
  return next
}

const editHref = (id: string): Route<`/admin/proyectos/${string}`> =>
  `/admin/proyectos/${id}`

const reorderButton =
  'flex size-7 items-center justify-center rounded-control hover:text-content-primary disabled:opacity-30'

const OrderControls = ({
  title,
  isFirst,
  isLast,
  onMove,
}: {
  readonly title: string
  readonly isFirst: boolean
  readonly isLast: boolean
  readonly onMove: (offset: number) => void
}) => (
  <div className="flex items-center gap-1 text-content-tertiary">
    <GripIcon aria-hidden="true" className="cursor-grab" />
    <button
      type="button"
      aria-label={`Subir ${title}`}
      disabled={isFirst}
      onClick={() => onMove(-1)}
      className={reorderButton}
    >
      <ArrowUpIcon width={14} height={14} />
    </button>
    <button
      type="button"
      aria-label={`Bajar ${title}`}
      disabled={isLast}
      onClick={() => onMove(1)}
      className={reorderButton}
    >
      <ArrowDownIcon width={14} height={14} />
    </button>
  </div>
)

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
    <button
      type="submit"
      aria-pressed={row.featured}
      aria-label={`Destacar ${row.title} en Inicio`}
      disabled={!row.isPublished}
      title={
        row.isPublished ? undefined : 'Publica el proyecto para destacarlo'
      }
      className={`flex size-8 items-center justify-center rounded-control disabled:opacity-30 ${
        row.featured
          ? 'text-status-warning'
          : 'text-content-tertiary hover:text-content-primary'
      }`}
    >
      <StarIcon fill={row.featured ? 'currentColor' : 'none'} />
    </button>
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
  const router = useRouter()
  const [order, setOrder] = useState(rows.map((row) => row.id))
  const [dragged, setDragged] = useState<string | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [, startTransition] = useTransition()
  const byId = new Map(rows.map((row) => [row.id, row]))

  const commit = (next: readonly string[]) => {
    setOrder([...next])
    setProblem(null)
    void reorderProjectsAction(next).then((state) => {
      if (state.status === 'error') setProblem(state.message ?? null)
      startTransition(() => router.refresh())
      return state
    })
  }

  const handleDrop = (event: DragEvent, targetId: string) => {
    event.preventDefault()
    if (!dragged || dragged === targetId) return
    commit(move(order, order.indexOf(dragged), order.indexOf(targetId)))
    setDragged(null)
  }

  const moveBy = (id: string, offset: number) => {
    const from = order.indexOf(id)
    const to = from + offset
    if (to < 0 || to >= order.length) return
    commit(move(order, from, to))
  }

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
                draggable={canReorder}
                onDragStart={() => setDragged(row.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => handleDrop(event, row.id)}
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
