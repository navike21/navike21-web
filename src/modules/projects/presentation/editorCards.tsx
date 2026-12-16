'use client'

import type { MediaChoice } from '@modules/media/client'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  Field,
  inputClassName,
  PlusIcon,
  TrashIcon,
} from '@shared/ui'
import Image from 'next/image'

import {
  PROJECT_CATEGORIES,
  PROJECT_LIMITS as LIMITS,
  type ProjectCategory,
} from '../domain/project'
import { CardHeader, cardClassName, TextField } from './editorFields'
import { moveItem, type EditorContent } from './editorState'
import { CATEGORY_LABELS } from './projectLabels'

export type CardProps = {
  readonly content: EditorContent
  readonly update: (changes: Partial<EditorContent>) => void
  readonly errors: Readonly<Record<string, string>>
}

export const Thumb = ({
  choice,
  className,
}: {
  readonly choice: MediaChoice
  readonly className: string
}) => (
  <Image
    src={choice.url}
    alt={choice.altText}
    width={choice.width}
    height={choice.height}
    sizes="320px"
    className={className}
  />
)

const YearSelect = ({
  id,
  label,
  value,
  years,
  error,
  allowEmpty,
  onChange,
}: {
  readonly id: string
  readonly label: string
  readonly value: number | null
  readonly years: readonly number[]
  readonly error?: string | undefined
  readonly allowEmpty: boolean
  readonly onChange: (year: number | null) => void
}) => (
  <Field id={id} label={label} error={error}>
    <select
      id={id}
      value={value ?? ''}
      onChange={(event) =>
        onChange(event.target.value === '' ? null : Number(event.target.value))
      }
      className={inputClassName}
    >
      {allowEmpty ? <option value="">Un solo año</option> : null}
      {years.map((year) => (
        <option key={year} value={year}>
          {year}
        </option>
      ))}
    </select>
  </Field>
)

const CategorySelect = ({ content, update }: CardProps) => (
  <Field id="project-category" label="Categoría">
    <select
      id="project-category"
      value={content.category}
      onChange={(event) => {
        const category = PROJECT_CATEGORIES.find(
          (key): key is ProjectCategory => key === event.target.value,
        )
        if (category) update({ category })
      }}
      className={inputClassName}
    >
      {PROJECT_CATEGORIES.map((category) => (
        <option key={category} value={category}>
          {CATEGORY_LABELS[category]}
        </option>
      ))}
    </select>
  </Field>
)

type GeneralCardProps = CardProps & {
  readonly years: readonly number[]
  readonly isPublished: boolean
  readonly onTitle: (title: string) => void
  readonly onSlug: (slug: string) => void
}

export const GeneralCard = (props: GeneralCardProps) => {
  const { content, update, errors, years, isPublished } = props
  return (
    <section className={cardClassName}>
      <CardHeader
        title="Datos generales"
        description="Lo que se ve en la tarjeta del proyecto y en el encabezado del caso."
      />
      <div className="grid gap-5 md:grid-cols-2">
        <TextField
          id="project-title"
          label="Título"
          value={content.title}
          maxLength={LIMITS.title}
          error={errors['title']}
          onChange={props.onTitle}
        />
        <TextField
          id="project-slug"
          label="Dirección web"
          value={content.slug}
          maxLength={LIMITS.slug}
          error={errors['slug']}
          disabled={isPublished}
          hint={
            isPublished
              ? 'No cambia después de publicar.'
              : `/proyectos/${content.slug}`
          }
          onChange={props.onSlug}
        />
        <TextField
          id="project-client"
          label="Cliente"
          value={content.client}
          maxLength={LIMITS.client}
          error={errors['client']}
          onChange={(client) => update({ client })}
        />
        <CategorySelect {...props} />
      </div>
      <div className="grid gap-5 md:grid-cols-[1fr_140px_140px]">
        <TextField
          id="project-work-type"
          label="Tipo de trabajo"
          value={content.workType}
          placeholder="E-commerce y landing"
          maxLength={LIMITS.workType}
          error={errors['workType']}
          onChange={(workType) => update({ workType })}
        />
        <YearSelect
          id="project-year-from"
          label="Desde"
          value={content.yearFrom}
          years={years}
          allowEmpty={false}
          onChange={(year) => {
            if (year !== null) update({ yearFrom: year })
          }}
        />
        <YearSelect
          id="project-year-to"
          label="Hasta"
          value={content.yearTo}
          years={years}
          error={errors['yearTo']}
          allowEmpty
          onChange={(yearTo) => update({ yearTo })}
        />
      </div>
      <TextField
        id="project-summary"
        label="Resumen"
        value={content.summary}
        maxLength={LIMITS.summary}
        error={errors['summary']}
        multiline
        showCount
        onChange={(summary) => update({ summary })}
      />
      <TextField
        id="project-site"
        label="Sitio del cliente (opcional)"
        value={content.siteUrl}
        placeholder="https://"
        maxLength={300}
        error={errors['siteUrl']}
        onChange={(siteUrl) => update({ siteUrl })}
      />
    </section>
  )
}

const galleryButton =
  'flex size-8 items-center justify-center rounded-control bg-surface-overlay text-content-primary disabled:opacity-30'

const GalleryItem = ({
  choice,
  index,
  total,
  onMove,
  onRemove,
}: {
  readonly choice: MediaChoice | undefined
  readonly index: number
  readonly total: number
  readonly onMove: (to: number) => void
  readonly onRemove: () => void
}) => (
  <li className="group relative">
    {choice ? (
      <Thumb
        choice={choice}
        className="aspect-[3/2] w-full rounded-image object-cover"
      />
    ) : (
      <span className="block aspect-[3/2] w-full rounded-image bg-surface-field" />
    )}
    <div className="absolute top-2 right-2 flex gap-1">
      <button
        type="button"
        aria-label="Mover antes"
        disabled={index === 0}
        className={galleryButton}
        onClick={() => onMove(index - 1)}
      >
        <ArrowUpIcon width={14} height={14} />
      </button>
      <button
        type="button"
        aria-label="Mover después"
        disabled={index === total - 1}
        className={galleryButton}
        onClick={() => onMove(index + 1)}
      >
        <ArrowDownIcon width={14} height={14} />
      </button>
      <button
        type="button"
        aria-label="Quitar de la galería"
        className={galleryButton}
        onClick={onRemove}
      >
        <TrashIcon width={14} height={14} />
      </button>
    </div>
  </li>
)

export const GalleryCard = ({
  content,
  update,
  choices,
  onAdd,
}: Omit<CardProps, 'errors'> & {
  readonly choices: ReadonlyMap<string, MediaChoice>
  readonly onAdd: () => void
}) => {
  const ids = content.galleryMediaIds
  return (
    <section className={cardClassName}>
      <CardHeader
        title="Galería"
        description="Se muestra al final del caso. La primera foto también se usa en la tarjeta si no hay portada."
      />
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {ids.map((id, index) => (
          <GalleryItem
            key={id}
            choice={choices.get(id)}
            index={index}
            total={ids.length}
            onMove={(to) =>
              update({ galleryMediaIds: moveItem(ids, index, to) })
            }
            onRemove={() =>
              update({ galleryMediaIds: ids.filter((item) => item !== id) })
            }
          />
        ))}
        {ids.length < LIMITS.gallery ? (
          <li>
            <button
              type="button"
              onClick={onAdd}
              className="flex aspect-[3/2] w-full flex-col items-center justify-center gap-2 rounded-image border border-dashed border-line-base text-admin-small text-content-accent hover:border-line-strong"
            >
              <PlusIcon />
              Agregar
            </button>
          </li>
        ) : null}
      </ul>
      <p className="text-admin-small text-content-tertiary">
        JPG, PNG, WebP o AVIF de hasta 8 MB. Cada imagen pide su texto
        alternativo en la biblioteca.
      </p>
    </section>
  )
}

export const SeoCard = ({ content, update, errors }: CardProps) => (
  <section className={cardClassName}>
    <CardHeader
      title="SEO"
      description="Si lo dejas vacío, se usan el título y el resumen del proyecto."
    />
    <TextField
      id="project-seo-title"
      label="Título para buscadores"
      value={content.seoTitle}
      placeholder={`${content.title} | navike21`}
      maxLength={LIMITS.seoTitle}
      error={errors['seoTitle']}
      showCount
      onChange={(value) => update({ seoTitle: value })}
    />
    <TextField
      id="project-seo-description"
      label="Descripción para buscadores"
      value={content.seoDescription}
      placeholder={content.summary}
      maxLength={LIMITS.seoDescription}
      error={errors['seoDescription']}
      multiline
      showCount
      onChange={(value) => update({ seoDescription: value })}
    />
  </section>
)

export const GooglePreviewCard = ({
  content,
}: {
  readonly content: EditorContent
}) => (
  <section className={cardClassName}>
    <CardHeader title="Vista en Google" />
    <div className="flex flex-col gap-1">
      <p className="truncate text-admin-small text-content-secondary">
        navike21.com › proyectos › {content.slug}
      </p>
      <p className="text-admin-body text-content-accent">
        {content.seoTitle || `${content.title} | navike21`}
      </p>
      <p className="line-clamp-3 text-admin-small text-content-secondary">
        {content.seoDescription ||
          content.summary ||
          'Escribe un resumen para mostrar aquí.'}
      </p>
    </div>
  </section>
)
