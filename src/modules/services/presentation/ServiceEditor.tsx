'use client'

import { MediaPicker, type MediaChoice } from '@modules/media/client'
import {
  Alert,
  ArrowDownIcon,
  ArrowUpIcon,
  Button,
  describedBy,
  ExternalLinkIcon,
  Field,
  IconButton,
  IDLE_FORM_STATE,
  ImageIcon,
  inputClassName,
  PlusIcon,
  Select,
  TrashIcon,
  toast,
  type FormState,
} from '@shared/ui'
import Image from 'next/image'
import { type ReactNode, useActionState, useEffect, useState } from 'react'

import {
  SERVICE_LIMITS as LIMITS,
  type CtaTarget,
  type ServiceContent,
} from '../domain/service'
import { CardHeader, cardClassName, TextField } from './editorFields'
import {
  canAddInclude,
  canAddKeyPoint,
  fromEditorContent,
  moveItem,
  newItemId,
  toEditorContent,
  type EditorContent,
} from './editorState'
import { saveServiceAction } from './serviceActions'

const SERVICE_FORM_ID = 'service-form'

const CTA_OPTIONS: readonly { value: CtaTarget; label: string }[] = [
  { value: 'contact', label: 'Formulario de contacto' },
  { value: 'whatsapp', label: 'WhatsApp' },
]

type CardProps = {
  readonly content: EditorContent
  readonly update: (changes: Partial<EditorContent>) => void
  readonly errors: Readonly<Record<string, string>>
}

const ServiceCard = ({
  content,
  update,
  errors,
  number,
}: CardProps & { readonly number: string }) => (
  <section className={cardClassName}>
    <CardHeader
      title="Tarjeta del servicio"
      description="Se ve en Inicio y en la página Servicios."
    />
    <div className="grid gap-4 md:grid-cols-[96px_1fr_1fr]">
      <Field id="service-number" label="Número">
        <input
          id="service-number"
          value={number}
          readOnly
          className={`${inputClassName} text-content-secondary`}
        />
      </Field>
      <TextField
        id="service-name"
        label="Nombre"
        value={content.name}
        maxLength={LIMITS.name}
        error={errors['name']}
        onChange={(name) => update({ name })}
      />
      <Field
        id="service-slug"
        label="Dirección web"
        error={errors['slug']}
        hint="Cambiarla rompe los enlaces que ya compartiste."
      >
        <div className="flex h-11 items-center rounded-field border border-line-subtle bg-surface-field pl-4 font-mono text-admin-small text-content-tertiary focus-within:border-line-focus">
          /servicios/
          <input
            id="service-slug"
            value={content.slug}
            maxLength={LIMITS.slug}
            aria-invalid={Boolean(errors['slug'])}
            aria-describedby={describedBy('service-slug', errors['slug'])}
            onChange={(event) =>
              update({ slug: event.target.value.toLowerCase() })
            }
            className="h-full min-w-0 flex-1 bg-transparent pr-4 text-content-primary focus:outline-none"
          />
        </div>
      </Field>
    </div>
    <TextField
      id="service-summary"
      label="Descripción corta"
      value={content.summary}
      maxLength={LIMITS.summary}
      error={errors['summary']}
      multiline
      showCount
      onChange={(summary) => update({ summary })}
    />
  </section>
)

const KeyPointsCard = ({ content, update, errors }: CardProps) => {
  const setPoints = (keyPoints: EditorContent['keyPoints']) =>
    update({ keyPoints })
  return (
    <section className={cardClassName}>
      <CardHeader
        title="Puntos clave"
        description={`Entre ${LIMITS.minKeyPoints} y ${LIMITS.maxKeyPoints}. Se muestran como lista en la tarjeta y en el detalle.`}
      />
      <ol className="flex flex-col gap-2">
        {content.keyPoints.map((item, index) => (
          <li
            key={item.id}
            className="flex items-center gap-2 rounded-field border border-line-subtle bg-surface-field pr-2 pl-4 focus-within:border-line-focus"
          >
            <input
              value={item.value}
              maxLength={LIMITS.keyPoint}
              aria-label={`Punto clave ${index + 1}`}
              placeholder="Escribe un punto clave"
              onChange={(event) =>
                setPoints(
                  content.keyPoints.map((point) =>
                    point.id === item.id
                      ? { ...point, value: event.target.value }
                      : point,
                  ),
                )
              }
              className="h-11 min-w-0 flex-1 bg-transparent text-admin-body text-content-primary placeholder:text-content-tertiary focus:outline-none"
            />
            <IconButton
              label="Subir punto"
              size="sm"
              disabled={index === 0}
              onClick={() =>
                setPoints(moveItem(content.keyPoints, index, index - 1))
              }
            >
              <ArrowUpIcon width={14} height={14} />
            </IconButton>
            <IconButton
              label="Bajar punto"
              size="sm"
              disabled={index === content.keyPoints.length - 1}
              onClick={() =>
                setPoints(moveItem(content.keyPoints, index, index + 1))
              }
            >
              <ArrowDownIcon width={14} height={14} />
            </IconButton>
            <IconButton
              label="Quitar punto"
              size="sm"
              variant="danger"
              onClick={() =>
                setPoints(
                  content.keyPoints.filter((point) => point.id !== item.id),
                )
              }
            >
              <TrashIcon width={16} height={16} />
            </IconButton>
          </li>
        ))}
      </ol>
      {errors['keyPoints'] ? (
        <p className="text-admin-small text-status-error">
          {errors['keyPoints']}
        </p>
      ) : null}
      {canAddKeyPoint(content) ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          icon={<PlusIcon width={16} height={16} />}
          className="w-fit"
          onClick={() =>
            setPoints([...content.keyPoints, { id: newItemId(), value: '' }])
          }
        >
          Agregar punto
        </Button>
      ) : null}
    </section>
  )
}

const DetailCard = ({ content, update, errors }: CardProps) => (
  <section className={cardClassName}>
    <CardHeader
      title="Página de detalle"
      description="La frase de “Qué resolvemos” y el botón de la página del servicio. Si la frase queda vacía, esa parte no se muestra."
    />
    <TextField
      id="service-intro"
      label="Qué resolvemos"
      value={content.intro}
      maxLength={LIMITS.intro}
      error={errors['intro']}
      multiline
      showCount
      onChange={(intro) => update({ intro })}
    />
    <div className="grid gap-4 md:grid-cols-2">
      <TextField
        id="service-cta-label"
        label="Texto del botón"
        value={content.ctaLabel}
        maxLength={LIMITS.ctaLabel}
        error={errors['ctaLabel']}
        onChange={(ctaLabel) => update({ ctaLabel })}
      />
      <Field id="service-cta-target" label="A dónde lleva">
        <Select
          id="service-cta-target"
          options={CTA_OPTIONS}
          value={content.ctaTarget}
          onChange={(ctaTarget) => update({ ctaTarget })}
        />
      </Field>
    </div>
  </section>
)

const IncludesCard = ({ content, update, errors }: CardProps) => {
  const setIncludes = (includes: EditorContent['includes']) =>
    update({ includes })
  const change = (id: string, field: 'title' | 'description', value: string) =>
    setIncludes(
      content.includes.map((item) =>
        item.id === id
          ? { ...item, value: { ...item.value, [field]: value } }
          : item,
      ),
    )
  return (
    <section className={cardClassName}>
      <CardHeader
        title="Qué incluye"
        description={`Hasta ${LIMITS.maxIncludes}. Se muestran como tarjetas en la página del servicio. Si no hay ninguna, esa parte no se muestra.`}
      />
      <ol className="flex flex-col gap-3">
        {content.includes.map((item, index) => (
          <li
            key={item.id}
            className="flex flex-col gap-3 rounded-field border border-line-subtle p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-admin-label text-content-tertiary">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="flex gap-1">
                <IconButton
                  label="Subir"
                  size="sm"
                  disabled={index === 0}
                  onClick={() =>
                    setIncludes(moveItem(content.includes, index, index - 1))
                  }
                >
                  <ArrowUpIcon width={14} height={14} />
                </IconButton>
                <IconButton
                  label="Bajar"
                  size="sm"
                  disabled={index === content.includes.length - 1}
                  onClick={() =>
                    setIncludes(moveItem(content.includes, index, index + 1))
                  }
                >
                  <ArrowDownIcon width={14} height={14} />
                </IconButton>
                <IconButton
                  label="Quitar"
                  size="sm"
                  variant="danger"
                  onClick={() =>
                    setIncludes(
                      content.includes.filter((other) => other.id !== item.id),
                    )
                  }
                >
                  <TrashIcon width={16} height={16} />
                </IconButton>
              </div>
            </div>
            <TextField
              id={`include-title-${item.id}`}
              label="Título"
              value={item.value.title}
              maxLength={LIMITS.includeTitle}
              onChange={(value) => change(item.id, 'title', value)}
            />
            <TextField
              id={`include-description-${item.id}`}
              label="Descripción"
              value={item.value.description}
              maxLength={LIMITS.includeDescription}
              onChange={(value) => change(item.id, 'description', value)}
            />
          </li>
        ))}
      </ol>
      {errors['includes'] ? (
        <p className="text-admin-small text-status-error">
          {errors['includes']}
        </p>
      ) : null}
      {canAddInclude(content) ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          icon={<PlusIcon width={16} height={16} />}
          className="w-fit"
          onClick={() =>
            setIncludes([
              ...content.includes,
              { id: newItemId(), value: { title: '', description: '' } },
            ])
          }
        >
          Agregar
        </Button>
      ) : null}
    </section>
  )
}

const ImageCard = ({
  image,
  onPick,
  onClear,
}: {
  readonly image: MediaChoice | undefined
  readonly onPick: () => void
  readonly onClear: () => void
}) => (
  <section className={cardClassName}>
    <CardHeader
      title="Imagen"
      description="Se usa en la tarjeta de la página Servicios y arriba del detalle."
    />
    {image ? (
      <>
        <Image
          src={image.url}
          alt={image.altText}
          width={image.width}
          height={image.height}
          sizes="320px"
          className="aspect-[3/2] w-full rounded-image object-cover"
        />
        <p className="text-admin-small text-content-secondary">
          {image.altText === ''
            ? 'Esta imagen no tiene texto alternativo. Agrégalo en la biblioteca.'
            : `Texto alternativo: ${image.altText}`}
        </p>
      </>
    ) : (
      <span className="flex aspect-[3/2] w-full items-center justify-center rounded-image bg-surface-field text-content-tertiary">
        <ImageIcon />
      </span>
    )}
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="secondary" onClick={onPick}>
        {image ? 'Reemplazar' : 'Elegir imagen'}
      </Button>
      {image ? (
        <Button type="button" variant="ghost" onClick={onClear}>
          Quitar
        </Button>
      ) : null}
    </div>
  </section>
)

const SeoCard = ({ content, update, errors }: CardProps) => (
  <section className={cardClassName}>
    <CardHeader
      title="SEO"
      description="Si lo dejas vacío, se usan el nombre y la descripción corta."
    />
    <TextField
      id="service-seo-title"
      label="Título para buscadores"
      value={content.seoTitle}
      placeholder={`${content.name} | navike21`}
      maxLength={LIMITS.seoTitle}
      error={errors['seoTitle']}
      showCount
      onChange={(seoTitle) => update({ seoTitle })}
    />
    <TextField
      id="service-seo-description"
      label="Descripción para buscadores"
      value={content.seoDescription}
      placeholder={content.summary}
      maxLength={LIMITS.seoDescription}
      error={errors['seoDescription']}
      multiline
      showCount
      onChange={(seoDescription) => update({ seoDescription })}
    />
  </section>
)

type ServiceEditorProps = {
  readonly serviceKey: string
  readonly number: string
  readonly content: ServiceContent
  readonly choices: readonly MediaChoice[]
  readonly publicUrl: string
  /** The list of the four services, drawn on the server. */
  readonly list: ReactNode
}

/** Edits one service; saving publishes the change at once. */
export const ServiceEditor = ({
  serviceKey,
  number,
  content: initial,
  choices,
  publicUrl,
  list,
}: ServiceEditorProps) => {
  const [content, setContent] = useState<EditorContent>(() =>
    toEditorContent(initial),
  )
  const [library, setLibrary] = useState<readonly MediaChoice[]>(choices)
  const [isPicking, setIsPicking] = useState(false)
  const [state, formAction, isSaving] = useActionState<FormState, FormData>(
    saveServiceAction,
    IDLE_FORM_STATE,
  )
  const errors = state.fieldErrors ?? {}
  useEffect(() => {
    if (state.status === 'success' && state.message)
      toast.success(state.message)
  }, [state])
  const update = (changes: Partial<EditorContent>) =>
    setContent((current) => ({ ...current, ...changes }))
  const cards = { content, update, errors }
  const image = content.imageMediaId
    ? library.find((choice) => choice.id === content.imageMediaId)
    : undefined

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="font-mono text-admin-label text-content-tertiary uppercase">
            Contenido
          </p>
          <h1 className="font-display text-admin-title font-light">
            Servicios
          </h1>
          <p className="text-admin-body text-content-secondary">
            Los cuatro servicios de la web. Cada uno alimenta su tarjeta en
            Inicio y Servicios, y su página de detalle. Al guardar, los cambios
            se publican.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-3 text-admin-body text-content-secondary hover:text-content-primary"
          >
            <ExternalLinkIcon width={16} height={16} />
            Ver página
          </a>
          <Button
            type="submit"
            form={SERVICE_FORM_ID}
            disabled={isSaving}
            aria-busy={isSaving}
          >
            {isSaving ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </div>
      </header>
      <div className="grid items-start gap-6 xl:grid-cols-[320px_1fr]">
        {list}
        <div className="flex flex-col gap-6">
          {state.status === 'error' && state.message ? (
            <Alert tone="error">{state.message}</Alert>
          ) : null}
          <form
            id={SERVICE_FORM_ID}
            action={formAction}
            className="flex flex-col gap-6"
            noValidate
          >
            <input type="hidden" name="key" value={serviceKey} />
            <input
              type="hidden"
              name="content"
              value={JSON.stringify(fromEditorContent(content))}
            />
            <ServiceCard {...cards} number={number} />
            <KeyPointsCard {...cards} />
            <ImageCard
              image={image}
              onPick={() => setIsPicking(true)}
              onClear={() => update({ imageMediaId: null })}
            />
            <DetailCard {...cards} />
            <IncludesCard {...cards} />
            <SeoCard {...cards} />
          </form>
        </div>
      </div>
      {isPicking ? (
        <MediaPicker
          title="Elegir imagen del servicio"
          choices={library}
          selectedIds={content.imageMediaId ? [content.imageMediaId] : []}
          multiple={false}
          onConfirm={(ids) => update({ imageMediaId: ids[0] ?? null })}
          onClose={() => setIsPicking(false)}
          onUploaded={(asset) => setLibrary((current) => [asset, ...current])}
        />
      ) : null}
    </div>
  )
}
