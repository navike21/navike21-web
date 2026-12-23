'use client'

import {
  Alert,
  Button,
  CardHeader,
  cardClassName,
  ExternalLinkIcon,
  Field,
  IDLE_FORM_STATE,
  Select,
  TextField,
  toast,
  type FormState,
} from '@shared/ui'
import Link from 'next/link'
import { useActionState, useEffect, useState } from 'react'

import { textsAdminHref } from '../application/textUseCases'
import {
  TEXT_PAGE_DEFINITIONS,
  TEXT_PAGE_ORDER,
  type PageTexts,
  type TextFieldDefinition,
  type TextPage,
} from '../domain/pageTexts'
import { HomeHeroPreview } from './HomeHeroPreview'
import { savePageTextsAction } from './textActions'

const FORM_ID = 'page-texts-form'

const PageTabs = ({ current }: { readonly current: TextPage }) => (
  <nav aria-label="Páginas" className="flex gap-6 border-b border-line-subtle">
    {TEXT_PAGE_ORDER.map((page) => {
      const active = page === current
      return (
        <Link
          key={page}
          href={textsAdminHref(page)}
          aria-current={active ? 'page' : undefined}
          className={`-mb-px border-b-2 pt-2.5 pb-2.5 text-admin-body font-medium whitespace-nowrap ${active ? 'border-line-focus text-content-primary' : 'border-transparent text-content-tertiary hover:text-content-primary'}`}
        >
          {TEXT_PAGE_DEFINITIONS[page].label}
        </Link>
      )
    })}
  </nav>
)

type FieldProps = {
  readonly field: TextFieldDefinition
  readonly value: string
  readonly error: string | undefined
  readonly onChange: (value: string) => void
}

const rowClassName = (row: readonly TextFieldDefinition[]): string => {
  if (row.length === 1) return 'grid gap-4'
  return row[0]?.narrow
    ? 'grid gap-4 md:grid-cols-[120px_1fr]'
    : 'grid gap-4 md:grid-cols-2'
}

const fieldId = (key: string) => `text-${key.replaceAll('.', '-')}`

const TextInput = ({ field, value, error, onChange }: FieldProps) => {
  const id = fieldId(field.key)
  if (field.kind === 'choice') {
    return (
      <Field id={id} label={field.label} error={error}>
        <Select
          id={id}
          options={field.options ?? []}
          value={value}
          onChange={onChange}
        />
      </Field>
    )
  }
  const missing =
    field.optional && value.trim() === '' ? field.missingHint : undefined
  return (
    <TextField
      id={id}
      label={field.label}
      value={value}
      maxLength={field.max}
      error={error}
      hint={missing ?? field.hint}
      multiline={field.kind === 'paragraph'}
      showCount={field.kind === 'paragraph'}
      onChange={onChange}
    />
  )
}

type PageTextsEditorProps = {
  readonly page: TextPage
  readonly texts: PageTexts
  /** Where to see the page, or null while the page is not on the site yet. */
  readonly publicUrl: string | null
}

/** Edits the texts of one page; saving publishes them at once. */
export const PageTextsEditor = ({
  page,
  texts: initial,
  publicUrl,
}: PageTextsEditorProps) => {
  const definition = TEXT_PAGE_DEFINITIONS[page]
  const [texts, setTexts] = useState<PageTexts>(initial)
  const [state, formAction, isSaving] = useActionState<FormState, FormData>(
    savePageTextsAction,
    IDLE_FORM_STATE,
  )
  const errors = state.fieldErrors ?? {}
  useEffect(() => {
    if (state.status === 'success' && state.message)
      toast.success(state.message)
  }, [state])
  const change = (key: string) => (value: string) =>
    setTexts((current) => ({ ...current, [key]: value }))

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="font-mono text-admin-label text-content-tertiary uppercase">
            Contenido
          </p>
          <h1 className="font-display text-admin-title font-light">
            Textos de páginas
          </h1>
          <p className="text-admin-body text-content-secondary">
            Los textos clave de cada página. La estructura y las animaciones
            quedan en el código; aquí cambias lo que dice.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {publicUrl ? (
            <a
              href={publicUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-3 text-admin-body text-content-secondary hover:text-content-primary"
            >
              <ExternalLinkIcon width={16} height={16} />
              Ver {definition.label}
            </a>
          ) : null}
          <Button
            type="submit"
            form={FORM_ID}
            disabled={isSaving}
            aria-busy={isSaving}
          >
            {isSaving ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </div>
      </header>
      <PageTabs current={page} />
      <div
        className={`grid items-start gap-6 ${page === 'home' ? 'xl:grid-cols-[1fr_380px]' : ''}`}
      >
        <div className="flex flex-col gap-6">
          {state.status === 'error' && state.message ? (
            <Alert tone="error">{state.message}</Alert>
          ) : null}
          <form
            id={FORM_ID}
            action={formAction}
            className="flex flex-col gap-6"
            noValidate
          >
            <input type="hidden" name="page" value={page} />
            <input type="hidden" name="texts" value={JSON.stringify(texts)} />
            {definition.sections.map((section) => (
              <section
                key={section.id}
                aria-label={section.title}
                className={cardClassName}
              >
                <CardHeader
                  number={section.number}
                  title={section.title}
                  description={section.description}
                />
                {section.rows.map((row) => (
                  <div
                    key={row.map((field) => field.key).join('|')}
                    className={rowClassName(row)}
                  >
                    {row.map((field) => (
                      <TextInput
                        key={field.key}
                        field={field}
                        value={texts[field.key] ?? ''}
                        error={errors[field.key]}
                        onChange={change(field.key)}
                      />
                    ))}
                  </div>
                ))}
              </section>
            ))}
          </form>
        </div>
        {page === 'home' ? (
          <aside className="xl:sticky xl:top-8">
            <HomeHeroPreview texts={texts} />
          </aside>
        ) : null}
      </div>
    </div>
  )
}
