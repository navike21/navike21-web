'use client'

import {
  Alert,
  Avatar,
  Button,
  EmptyState,
  IconButton,
  OrderControls,
  PencilIcon,
  PlusIcon,
  QuoteIcon,
  StatusChip,
  useReorder,
} from '@shared/ui'
import { type ReactNode, useCallback, useState } from 'react'

import { authorLine, type TestimonialContent } from '../domain/testimonial'
import { reorderTestimonialsAction } from './clientActions'
import { ScreenHeader } from './ScreenHeader'
import { TestimonialDialog } from './TestimonialDialog'

type TestimonialRow = TestimonialContent & { readonly id: string }

const DESCRIPTION =
  'Solo los testimonios publicados aparecen en la web, en el orden de esta lista. Publica solo los que el cliente aprobó.'

type RowProps = {
  readonly testimonial: TestimonialRow
  readonly order: {
    readonly isFirst: boolean
    readonly isLast: boolean
    readonly onMove: (offset: number) => void
  }
  readonly onEdit: () => void
}

const Row = ({ testimonial, order, onEdit }: RowProps) => (
  <div className="flex items-center gap-4 px-5 py-4.5">
    <OrderControls
      title={`el testimonio de ${testimonial.authorName}`}
      {...order}
    />
    <Avatar name={testimonial.authorName} />
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <p className="text-admin-body text-content-primary">
        «{testimonial.quote}»
      </p>
      <p className="truncate text-admin-small text-content-tertiary">
        {authorLine(testimonial)}
      </p>
    </div>
    <StatusChip
      tone={testimonial.status === 'published' ? 'success' : 'neutral'}
      label={testimonial.status === 'published' ? 'Publicado' : 'Borrador'}
    />
    <IconButton
      size="sm"
      label={`Editar el testimonio de ${testimonial.authorName}`}
      onClick={onEdit}
    >
      <PencilIcon width={16} height={16} />
    </IconButton>
  </div>
)

type TestimonialsBoardProps = {
  readonly testimonials: readonly TestimonialRow[]
  readonly companies: readonly string[]
  readonly tabs: ReactNode
}

/** /admin/clientes?pestana=testimonios: the testimonials in their order. */
export const TestimonialsBoard = ({
  testimonials,
  companies,
  tabs,
}: TestimonialsBoardProps) => {
  const { order, dragged, problem, moveBy, dragProps } = useReorder(
    testimonials.map((testimonial) => testimonial.id),
    reorderTestimonialsAction,
  )
  const [editing, setEditing] = useState<string | null>(null)
  const close = useCallback(() => setEditing(null), [])
  const byId = new Map(testimonials.map((item) => [item.id, item]))
  const current = editing && editing !== 'new' ? byId.get(editing) : undefined
  const add = () => setEditing('new')

  return (
    <div className="flex flex-col gap-7">
      <ScreenHeader
        description={DESCRIPTION}
        action={
          <Button icon={<PlusIcon />} onClick={add}>
            Agregar testimonio
          </Button>
        }
      />
      {tabs}
      {problem ? <Alert tone="error">{problem}</Alert> : null}
      {order.length === 0 ? (
        <EmptyState
          icon={<QuoteIcon width={32} height={32} />}
          title="Aún no hay testimonios"
          description="Agrega cada testimonio cuando el cliente te dé su permiso. Queda en borrador hasta que lo publiques."
          actions={
            <Button variant="secondary" icon={<PlusIcon />} onClick={add}>
              Agregar testimonio
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-line-subtle overflow-hidden rounded-card border border-line-subtle bg-surface-panel">
          {order.map((id, index) => {
            const testimonial = byId.get(id)
            if (!testimonial) return null
            return (
              <div
                key={id}
                {...dragProps(id)}
                className={dragged === id ? 'opacity-50' : undefined}
              >
                <Row
                  testimonial={testimonial}
                  order={{
                    isFirst: index === 0,
                    isLast: index === order.length - 1,
                    onMove: (offset) => moveBy(id, offset),
                  }}
                  onEdit={() => setEditing(id)}
                />
              </div>
            )
          })}
        </div>
      )}
      {editing ? (
        <TestimonialDialog
          key={editing}
          testimonial={current ?? null}
          companies={companies}
          onClose={close}
        />
      ) : null}
    </div>
  )
}
