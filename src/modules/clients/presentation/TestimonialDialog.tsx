'use client'

import { Field, Select, TextField } from '@shared/ui'
import { useState } from 'react'

import {
  TESTIMONIAL_LIMITS as LIMITS,
  type TestimonialContent,
  type TestimonialStatus,
} from '../domain/testimonial'
import { deleteTestimonialAction, saveTestimonialAction } from './clientActions'
import { ItemDialog } from './ItemDialog'

const EMPTY: TestimonialContent = {
  quote: '',
  authorName: '',
  authorRole: '',
  company: '',
  status: 'draft',
}

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Borrador: no se ve en la web' },
  { value: 'published', label: 'Publicado en la web' },
] as const

const SHOWN_COMPANIES = 4

/** "Tus clientes: A, B, C, D…", as a reminder of how each client is written. */
const companiesHint = (companies: readonly string[]): string | undefined => {
  if (companies.length === 0) return undefined
  const more = companies.length > SHOWN_COMPANIES ? '…' : ''
  return `Tus clientes: ${companies.slice(0, SHOWN_COMPANIES).join(', ')}${more}`
}

type TestimonialDialogProps = {
  readonly testimonial: (TestimonialContent & { readonly id: string }) | null
  /** Client names, offered as suggestions for the company. */
  readonly companies: readonly string[]
  readonly onClose: () => void
}

/** Add or edit one testimonial. */
export const TestimonialDialog = ({
  testimonial,
  companies,
  onClose,
}: TestimonialDialogProps) => {
  const [content, setContent] = useState<TestimonialContent>(
    testimonial ?? EMPTY,
  )
  const update = (change: Partial<TestimonialContent>) =>
    setContent((current) => ({ ...current, ...change }))

  return (
    <ItemDialog
      title={testimonial ? 'Editar testimonio' : 'Agregar testimonio'}
      itemId={testimonial?.id ?? null}
      save={saveTestimonialAction}
      remove={deleteTestimonialAction}
      removeTitle="¿Eliminar este testimonio?"
      removeDetail="Sale de la web y del gestor. Si solo quieres esconderlo, pásalo a borrador."
      onClose={onClose}
    >
      {(errors) => (
        <>
          <input type="hidden" name="quote" value={content.quote} />
          <input type="hidden" name="authorName" value={content.authorName} />
          <input type="hidden" name="authorRole" value={content.authorRole} />
          <input type="hidden" name="company" value={content.company} />
          <TextField
            id="testimonial-quote"
            label="Testimonio"
            value={content.quote}
            maxLength={LIMITS.quote}
            error={errors['quote']}
            hint="Sin comillas: la web las agrega."
            multiline
            showCount
            onChange={(quote) => update({ quote })}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              id="testimonial-name"
              label="Nombre"
              value={content.authorName}
              maxLength={LIMITS.authorName}
              error={errors['authorName']}
              onChange={(authorName) => update({ authorName })}
            />
            <TextField
              id="testimonial-role"
              label="Cargo (opcional)"
              value={content.authorRole}
              maxLength={LIMITS.authorRole}
              error={errors['authorRole']}
              onChange={(authorRole) => update({ authorRole })}
            />
          </div>
          <TextField
            id="testimonial-company"
            label="Empresa (opcional)"
            value={content.company}
            maxLength={LIMITS.company}
            error={errors['company']}
            hint={companiesHint(companies)}
            onChange={(company) => update({ company })}
          />
          <Field
            id="testimonial-status"
            label="Estado"
            error={errors['status']}
          >
            <Select<TestimonialStatus>
              id="testimonial-status"
              name="status"
              options={STATUS_OPTIONS}
              value={content.status}
              onChange={(status) => update({ status })}
            />
          </Field>
        </>
      )}
    </ItemDialog>
  )
}
