'use client'

import type { MediaChoice } from '@modules/media/client'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  Button,
  ImageIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from '@shared/ui'
import { useState } from 'react'

import {
  PROJECT_LIMITS as LIMITS,
  SECTION_KINDS,
  type ChallengeSection,
  type ProjectSection,
  type QuoteSection,
  type ResultsSection,
  type SolutionSection,
  type ResultItem,
  type SectionKind,
} from '../domain/project'
import { CardHeader, cardClassName, TextField } from './editorFields'
import {
  moveItem,
  newSection,
  sectionPreview,
  sectionTitle,
} from './editorState'
import { SECTION_LABELS } from './projectLabels'

type SectionsEditorProps = {
  readonly sections: readonly ProjectSection[]
  readonly onChange: (sections: readonly ProjectSection[]) => void
  readonly errors: Readonly<Record<string, string>>
  readonly choices: ReadonlyMap<string, MediaChoice>
  readonly onPickImage: (sectionId: string) => void
}

const iconButton =
  'flex size-8 items-center justify-center rounded-control text-content-secondary hover:text-content-primary disabled:opacity-30'

type FieldHelpers = {
  readonly id: (field: string) => string
  readonly error: (field: string) => string | undefined
}

type TextSection = ChallengeSection | SolutionSection

const SolutionImage = ({
  image,
  onPick,
  onClear,
}: {
  readonly image: MediaChoice | undefined
  readonly onPick: () => void
  readonly onClear: () => void
}) => (
  <div className="flex items-center gap-3">
    <Button type="button" variant="secondary" onClick={onPick}>
      <ImageIcon />
      {image ? 'Cambiar imagen' : 'Elegir imagen'}
    </Button>
    {image ? (
      <>
        <span className="truncate text-admin-small text-content-secondary">
          {image.filename}
        </span>
        <Button type="button" variant="ghost" onClick={onClear}>
          Quitar
        </Button>
      </>
    ) : null}
  </div>
)

const TextSectionFields = ({
  section,
  fields: { id, error },
  onChange,
  choices,
  onPickImage,
}: {
  readonly section: TextSection
  readonly fields: FieldHelpers
  readonly onChange: (section: ProjectSection) => void
  readonly choices: ReadonlyMap<string, MediaChoice>
  readonly onPickImage: () => void
}) => (
  <div className="flex flex-col gap-4">
    <TextField
      id={id('title')}
      label="Título"
      value={section.title}
      maxLength={LIMITS.sectionTitle}
      error={error('title')}
      onChange={(title) => onChange({ ...section, title })}
    />
    <TextField
      id={id('body')}
      label="Texto"
      value={section.body}
      maxLength={LIMITS.sectionBody}
      error={error('body')}
      multiline
      showCount
      onChange={(body) => onChange({ ...section, body })}
    />
    {section.kind === 'solution' ? (
      <SolutionImage
        image={section.mediaId ? choices.get(section.mediaId) : undefined}
        onPick={onPickImage}
        onClear={() => onChange({ ...section, mediaId: null })}
      />
    ) : null}
  </div>
)

const ResultsFields = ({
  section,
  fields: { id, error },
  onChange,
}: {
  readonly section: ResultsSection
  readonly fields: FieldHelpers
  readonly onChange: (section: ProjectSection) => void
}) => {
  const setItem = (itemIndex: number, item: ResultItem) =>
    onChange({
      ...section,
      items: section.items.map((current, position) =>
        position === itemIndex ? item : current,
      ),
    })
  return (
    <div className="flex flex-col gap-4">
      <TextField
        id={id('title')}
        label="Título"
        value={section.title}
        maxLength={LIMITS.sectionTitle}
        error={error('title')}
        onChange={(title) => onChange({ ...section, title })}
      />
      {section.items.map((item, itemIndex) => (
        <div
          // Items have no identity of their own; position is the key.
          // oxlint-disable-next-line react/no-array-index-key
          key={itemIndex}
          className="grid gap-3 md:grid-cols-[140px_1fr_auto] md:items-end"
        >
          <TextField
            id={id(`value-${itemIndex}`)}
            label="Cifra"
            value={item.value}
            placeholder="+38 %"
            maxLength={LIMITS.resultValue}
            onChange={(value) => setItem(itemIndex, { ...item, value })}
          />
          <TextField
            id={id(`label-${itemIndex}`)}
            label="Qué mide"
            value={item.label}
            placeholder="de pedidos en temporada"
            maxLength={LIMITS.resultLabel}
            onChange={(label) => setItem(itemIndex, { ...item, label })}
          />
          <button
            type="button"
            aria-label={`Quitar cifra ${itemIndex + 1}`}
            className={iconButton}
            onClick={() =>
              onChange({
                ...section,
                items: section.items.filter(
                  (_, position) => position !== itemIndex,
                ),
              })
            }
          >
            <TrashIcon width={16} height={16} />
          </button>
        </div>
      ))}
      {section.items.length < LIMITS.results ? (
        <Button
          type="button"
          variant="ghost"
          className="self-start"
          onClick={() =>
            onChange({
              ...section,
              items: [...section.items, { value: '', label: '' }],
            })
          }
        >
          <PlusIcon />
          Agregar cifra
        </Button>
      ) : null}
      <TextField
        id={id('note')}
        label="Nota al pie"
        value={section.note}
        placeholder="Solo mostramos cifras que el cliente confirma."
        maxLength={LIMITS.sectionTitle}
        onChange={(note) => onChange({ ...section, note })}
      />
    </div>
  )
}

const QuoteFields = ({
  section,
  fields: { id, error },
  onChange,
}: {
  readonly section: QuoteSection
  readonly fields: FieldHelpers
  readonly onChange: (section: ProjectSection) => void
}) => (
  <div className="flex flex-col gap-4">
    <TextField
      id={id('quote')}
      label="Cita"
      value={section.quote}
      maxLength={LIMITS.sectionBody}
      error={error('quote')}
      multiline
      onChange={(quote) => onChange({ ...section, quote })}
    />
    <div className="grid gap-4 md:grid-cols-2">
      <TextField
        id={id('author')}
        label="Quién lo dijo"
        value={section.author}
        maxLength={LIMITS.client}
        onChange={(author) => onChange({ ...section, author })}
      />
      <TextField
        id={id('role')}
        label="Cargo"
        value={section.role}
        maxLength={LIMITS.client}
        onChange={(role) => onChange({ ...section, role })}
      />
    </div>
  </div>
)

const SectionFields = ({
  section,
  index,
  onChange,
  errors,
  choices,
  onPickImage,
}: {
  readonly section: ProjectSection
  readonly index: number
  readonly onChange: (section: ProjectSection) => void
  readonly errors: Readonly<Record<string, string>>
  readonly choices: ReadonlyMap<string, MediaChoice>
  readonly onPickImage: () => void
}) => {
  const fields: FieldHelpers = {
    id: (field) => `section-${section.id}-${field}`,
    error: (field) => errors[`sections.${index}.${field}`],
  }
  if (section.kind === 'results') {
    return (
      <ResultsFields section={section} fields={fields} onChange={onChange} />
    )
  }
  if (section.kind === 'quote') {
    return <QuoteFields section={section} fields={fields} onChange={onChange} />
  }
  return (
    <TextSectionFields
      section={section}
      fields={fields}
      onChange={onChange}
      choices={choices}
      onPickImage={onPickImage}
    />
  )
}

export const SectionsEditor = ({
  sections,
  onChange,
  errors,
  choices,
  onPickImage,
}: SectionsEditorProps) => {
  const [openId, setOpenId] = useState<string | null>(null)

  const add = (kind: SectionKind) => {
    const section = newSection(kind, crypto.randomUUID())
    onChange([...sections, section])
    setOpenId(section.id)
  }

  return (
    <section className={cardClassName}>
      <CardHeader
        title="Secciones del caso"
        description="El orden aquí es el orden en la página del caso."
      />
      <ol className="flex flex-col gap-3">
        {sections.map((section, index) => {
          const isOpen = openId === section.id
          const hasError = Object.keys(errors).some((key) =>
            key.startsWith(`sections.${index}.`),
          )
          return (
            <li
              key={section.id}
              className={`rounded-field border bg-surface-field ${
                hasError ? 'border-status-error' : 'border-line-subtle'
              }`}
            >
              <div className="flex items-center gap-3 px-4 py-3">
                <span className="w-20 shrink-0 rounded-control bg-surface-selection px-2 py-1 text-center font-mono text-admin-label text-content-accent uppercase">
                  {SECTION_LABELS[section.kind]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-admin-body font-medium">
                    {sectionTitle(section) || 'Sin título'}
                  </p>
                  <p className="truncate text-admin-small text-content-secondary">
                    {sectionPreview(section) || 'Vacía'}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Subir sección"
                  disabled={index === 0}
                  className={iconButton}
                  onClick={() => onChange(moveItem(sections, index, index - 1))}
                >
                  <ArrowUpIcon width={16} height={16} />
                </button>
                <button
                  type="button"
                  aria-label="Bajar sección"
                  disabled={index === sections.length - 1}
                  className={iconButton}
                  onClick={() => onChange(moveItem(sections, index, index + 1))}
                >
                  <ArrowDownIcon width={16} height={16} />
                </button>
                <button
                  type="button"
                  aria-label={isOpen ? 'Cerrar sección' : 'Editar sección'}
                  aria-expanded={isOpen}
                  className={iconButton}
                  onClick={() => setOpenId(isOpen ? null : section.id)}
                >
                  <PencilIcon width={16} height={16} />
                </button>
                <button
                  type="button"
                  aria-label="Quitar sección"
                  className={iconButton}
                  onClick={() =>
                    onChange(sections.filter((item) => item.id !== section.id))
                  }
                >
                  <TrashIcon width={16} height={16} />
                </button>
              </div>
              {isOpen ? (
                <div className="border-t border-line-subtle px-4 py-4">
                  <SectionFields
                    section={section}
                    index={index}
                    errors={errors}
                    choices={choices}
                    onPickImage={() => onPickImage(section.id)}
                    onChange={(updated) =>
                      onChange(
                        sections.map((item) =>
                          item.id === section.id ? updated : item,
                        ),
                      )
                    }
                  />
                </div>
              ) : null}
            </li>
          )
        })}
      </ol>
      {sections.length < LIMITS.sections ? (
        <div className="flex flex-wrap items-center gap-2 rounded-field border border-dashed border-line-base px-4 py-3">
          <span className="text-admin-small text-content-secondary">
            Agregar sección:
          </span>
          {SECTION_KINDS.map((kind) => (
            <Button
              key={kind}
              type="button"
              variant="ghost"
              onClick={() => add(kind)}
            >
              <PlusIcon />
              {SECTION_LABELS[kind]}
            </Button>
          ))}
        </div>
      ) : null}
    </section>
  )
}
