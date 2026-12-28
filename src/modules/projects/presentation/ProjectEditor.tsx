'use client'

import { MediaPicker, type MediaChoice } from '@modules/media/client'
import {
  Alert,
  Button,
  cardClassName,
  CardHeader,
  ChevronLeftIcon,
  ConfirmDialog,
  ExternalLinkIcon,
  type FormState,
  IDLE_FORM_STATE,
  ImageIcon,
  StatusChip,
  SubmitButton,
  Switch,
  toast,
  TrashIcon,
} from '@shared/ui'
import Link from 'next/link'
import { useActionState, useEffect, useState } from 'react'

import {
  PROJECT_LIMITS as LIMITS,
  type ProjectContent,
} from '../domain/project'
import {
  GalleryCard,
  GeneralCard,
  GooglePreviewCard,
  SeoCard,
  Thumb,
} from './editorCards'
import { toEditorContent, withTitle, type EditorContent } from './editorState'
import {
  deleteProjectAction,
  saveProjectAction,
  setFeaturedAction,
  unpublishProjectAction,
} from './projectActions'
import { SectionsEditor } from './SectionsEditor'

export type EditorProject = {
  readonly id: string
  readonly content: ProjectContent
  readonly isPublished: boolean
  readonly hasUnpublishedChanges: boolean
  readonly featured: boolean
  readonly position: number
  readonly total: number
  readonly publishedLabel: string | null
  readonly updatedLabel: string
  readonly publicUrl: string
}

export type PickerTarget =
  | { readonly kind: 'cover' }
  | { readonly kind: 'logo' }
  | { readonly kind: 'gallery' }
  | { readonly kind: 'section'; readonly sectionId: string }

const PICKER_TITLES: Record<PickerTarget['kind'], string> = {
  cover: 'Elegir portada',
  logo: 'Elegir logo del cliente',
  gallery: 'Agregar a la galería',
  section: 'Elegir imagen de la sección',
}

/** The images already chosen for the slot the picker is filling. */
export const pickedIdsFor = (
  picker: PickerTarget,
  content: EditorContent,
): readonly string[] => {
  if (picker.kind === 'cover') {
    return content.coverMediaId ? [content.coverMediaId] : []
  }
  if (picker.kind === 'logo') {
    return content.logoMediaId ? [content.logoMediaId] : []
  }
  if (picker.kind === 'gallery') return []
  const section = content.sections.find((item) => item.id === picker.sectionId)
  return section?.kind === 'solution' && section.mediaId
    ? [section.mediaId]
    : []
}

/** What changes in the content once the picker confirms its choice. */
export const applyPickTo = (
  picker: PickerTarget,
  content: EditorContent,
  ids: readonly string[],
): Partial<EditorContent> => {
  const [first = null] = ids
  if (picker.kind === 'cover') return { coverMediaId: first }
  if (picker.kind === 'logo') return { logoMediaId: first }
  if (picker.kind === 'gallery') {
    const added = ids.filter((id) => !content.galleryMediaIds.includes(id))
    return {
      galleryMediaIds: [...content.galleryMediaIds, ...added].slice(
        0,
        LIMITS.gallery,
      ),
    }
  }
  return {
    sections: content.sections.map((section) =>
      section.id === picker.sectionId && section.kind === 'solution'
        ? { ...section, mediaId: first }
        : section,
    ),
  }
}

const FORM_ID = 'project-form'

const FeaturedToggle = ({ project }: { readonly project: EditorProject }) => (
  <form
    action={setFeaturedAction}
    className="flex items-center justify-between gap-4"
  >
    <input type="hidden" name="id" value={project.id} />
    <input type="hidden" name="featured" value={String(!project.featured)} />
    <span className="text-admin-body text-content-secondary">
      Destacado en Inicio
    </span>
    <Switch
      type="submit"
      checked={project.featured}
      aria-label="Destacado en Inicio"
      disabled={!project.isPublished}
      title={
        project.isPublished ? undefined : 'Publica el proyecto para destacarlo'
      }
    />
  </form>
)

const SideActions = ({ project }: { readonly project: EditorProject }) => {
  const [unpublishState, unpublish] = useActionState(
    unpublishProjectAction,
    IDLE_FORM_STATE,
  )
  const [deleteState, remove] = useActionState(
    deleteProjectAction,
    IDLE_FORM_STATE,
  )
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const problem =
    unpublishState.status === 'error' ? unpublishState.message : undefined
  useEffect(() => {
    if (unpublishState.status === 'success' && unpublishState.message)
      toast.success(unpublishState.message)
  }, [unpublishState])

  return (
    <div className="flex flex-col gap-3 border-t border-line-subtle pt-4">
      {project.isPublished ? (
        <form action={unpublish}>
          <input type="hidden" name="id" value={project.id} />
          <SubmitButton variant="ghost" pendingLabel="Despublicando…">
            Volver a borrador
          </SubmitButton>
        </form>
      ) : null}
      <Button
        variant="danger"
        size="sm"
        icon={<TrashIcon width={16} height={16} />}
        onClick={() => setIsConfirmingDelete(true)}
        className="w-fit"
      >
        Borrar proyecto
      </Button>
      <ConfirmDialog
        open={isConfirmingDelete}
        onClose={() => setIsConfirmingDelete(false)}
        title="¿Borrar este proyecto?"
        action={remove}
        confirmLabel="Sí, borrar"
        pendingLabel="Borrando…"
        problem={deleteState.message}
      >
        <input type="hidden" name="id" value={project.id} />
        <p>
          El proyecto se borra para siempre con sus secciones. Sus imágenes
          quedan en la biblioteca.
        </p>
      </ConfirmDialog>
      {problem ? <Alert tone="error">{problem}</Alert> : null}
    </div>
  )
}

const EditorHeader = ({
  project,
  title,
  isSaving,
}: {
  readonly project: EditorProject
  readonly title: string
  readonly isSaving: boolean
}) => (
  <header className="flex flex-wrap items-end justify-between gap-6">
    <div className="flex flex-col gap-2">
      <Link
        href="/admin/proyectos"
        className="flex items-center gap-1 font-mono text-admin-label text-content-tertiary uppercase hover:text-content-primary"
      >
        <ChevronLeftIcon width={14} height={14} />
        Proyectos
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-admin-title font-light">
          {title || 'Proyecto sin título'}
        </h1>
        <StatusChip
          tone={project.isPublished ? 'success' : 'neutral'}
          label={project.isPublished ? 'Publicado' : 'Borrador'}
        />
      </div>
      <p className="text-admin-small text-content-tertiary">
        Guardado {project.updatedLabel}
        {project.hasUnpublishedChanges ? ' · Tienes cambios sin publicar' : ''}
      </p>
    </div>
    <div className="flex gap-3">
      <Button
        type="submit"
        form={FORM_ID}
        name="intent"
        value="draft"
        variant="secondary"
        disabled={isSaving}
        aria-busy={isSaving}
      >
        {isSaving ? 'Guardando…' : 'Guardar borrador'}
      </Button>
      <Button
        type="submit"
        form={FORM_ID}
        name="intent"
        value="publish"
        disabled={isSaving}
        aria-busy={isSaving}
      >
        {project.isPublished ? 'Publicar cambios' : 'Publicar'}
      </Button>
    </div>
  </header>
)

const PublicationCard = ({ project }: { readonly project: EditorProject }) => (
  <section className={cardClassName}>
    <CardHeader title="Publicación" />
    <dl className="flex flex-col gap-3 text-admin-body">
      <div className="flex justify-between gap-4">
        <dt className="text-content-secondary">Estado</dt>
        <dd>
          <StatusChip
            tone={project.isPublished ? 'success' : 'neutral'}
            label={project.isPublished ? 'Publicado' : 'Borrador'}
          />
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-content-secondary">Posición</dt>
        <dd>
          {project.position} de {project.total}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-content-secondary">Publicado</dt>
        <dd>{project.publishedLabel ?? 'Todavía no'}</dd>
      </div>
    </dl>
    <FeaturedToggle project={project} />
    {project.isPublished ? (
      <a
        href={project.publicUrl}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 text-admin-body text-content-accent hover:underline"
      >
        <ExternalLinkIcon width={16} height={16} />
        Ver en navike21.com
      </a>
    ) : null}
    <SideActions project={project} />
  </section>
)

const CoverCard = ({
  cover,
  onPick,
  onClear,
}: {
  readonly cover: MediaChoice | undefined
  readonly onPick: () => void
  readonly onClear: () => void
}) => (
  <section className={cardClassName}>
    <CardHeader
      title="Portada"
      description="Se usa en la tarjeta y arriba del caso."
    />
    {cover ? (
      <>
        <Thumb
          choice={cover}
          className="aspect-[3/2] w-full rounded-image bg-surface-field object-contain p-[6%]"
        />
        <p className="text-admin-small text-content-secondary">
          {cover.altText === ''
            ? 'Esta imagen no tiene texto alternativo. Agrégalo en la biblioteca.'
            : `Texto alternativo: ${cover.altText}`}
        </p>
      </>
    ) : (
      <span className="flex aspect-[3/2] w-full items-center justify-center rounded-image bg-surface-field text-content-tertiary">
        <ImageIcon />
      </span>
    )}
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="secondary" onClick={onPick}>
        {cover ? 'Reemplazar' : 'Elegir portada'}
      </Button>
      {cover ? (
        <Button type="button" variant="ghost" onClick={onClear}>
          Quitar
        </Button>
      ) : null}
    </div>
  </section>
)

const LogoCard = ({
  logo,
  onPick,
  onClear,
}: {
  readonly logo: MediaChoice | undefined
  readonly onPick: () => void
  readonly onClear: () => void
}) => (
  <section className={cardClassName}>
    <CardHeader
      title="Logo del cliente"
      description="Mejor en SVG. Se dibuja nítido y centrado sobre la portada; usa una portada sin logo."
    />
    {logo ? (
      <Thumb
        choice={logo}
        className="aspect-[3/2] w-full rounded-image bg-night-900 object-contain p-6"
      />
    ) : (
      <span className="flex aspect-[3/2] w-full items-center justify-center rounded-image bg-surface-field text-content-tertiary">
        <ImageIcon />
      </span>
    )}
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="secondary" onClick={onPick}>
        {logo ? 'Reemplazar' : 'Elegir logo'}
      </Button>
      {logo ? (
        <Button type="button" variant="ghost" onClick={onClear}>
          Quitar
        </Button>
      ) : null}
    </div>
  </section>
)

type ProjectEditorProps = {
  readonly project: EditorProject
  readonly choices: readonly MediaChoice[]
  /** Years offered in the date fields, worked out on the server. */
  readonly years: readonly number[]
}

export const ProjectEditor = ({
  project,
  choices,
  years,
}: ProjectEditorProps) => {
  const [content, setContent] = useState<EditorContent>(() =>
    toEditorContent(project.content),
  )
  const [slugFollowsTitle, setSlugFollowsTitle] = useState(
    !project.isPublished && project.content.title === 'Proyecto sin título',
  )
  const [library, setLibrary] = useState<readonly MediaChoice[]>(choices)
  const [picker, setPicker] = useState<PickerTarget | null>(null)
  const [state, formAction, isSaving] = useActionState<FormState, FormData>(
    saveProjectAction,
    IDLE_FORM_STATE,
  )
  const errors = state.fieldErrors ?? {}
  useEffect(() => {
    if (state.status === 'success' && state.message)
      toast.success(state.message)
  }, [state])
  const byId = new Map(library.map((choice) => [choice.id, choice]))
  const update = (changes: Partial<EditorContent>) =>
    setContent((current) => ({ ...current, ...changes }))
  const cards = { content, update, errors }

  return (
    <div className="flex flex-col gap-8">
      <EditorHeader
        project={project}
        title={content.title}
        isSaving={isSaving}
      />
      {state.status === 'error' && state.message ? (
        <Alert tone="error">{state.message}</Alert>
      ) : null}
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_340px]">
        <form
          id={FORM_ID}
          action={formAction}
          className="flex flex-col gap-6"
          noValidate
        >
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="content" value={JSON.stringify(content)} />
          <GeneralCard
            {...cards}
            years={years}
            isPublished={project.isPublished}
            onTitle={(title) =>
              setContent((current) =>
                withTitle(
                  current,
                  title,
                  slugFollowsTitle && !project.isPublished,
                ),
              )
            }
            onSlug={(slug) => {
              setSlugFollowsTitle(false)
              update({ slug: slug.toLowerCase() })
            }}
          />
          <SectionsEditor
            sections={content.sections}
            errors={errors}
            choices={byId}
            onChange={(sections) => update({ sections })}
            onPickImage={(sectionId) =>
              setPicker({ kind: 'section', sectionId })
            }
          />
          <GalleryCard
            content={content}
            update={update}
            choices={byId}
            onAdd={() => setPicker({ kind: 'gallery' })}
          />
          <SeoCard {...cards} />
        </form>
        <aside className="flex flex-col gap-6">
          <PublicationCard project={project} />
          <CoverCard
            cover={
              content.coverMediaId ? byId.get(content.coverMediaId) : undefined
            }
            onPick={() => setPicker({ kind: 'cover' })}
            onClear={() => update({ coverMediaId: null })}
          />
          <LogoCard
            logo={
              content.logoMediaId ? byId.get(content.logoMediaId) : undefined
            }
            onPick={() => setPicker({ kind: 'logo' })}
            onClear={() => update({ logoMediaId: null })}
          />
          <GooglePreviewCard content={content} />
        </aside>
      </div>
      {picker ? (
        <MediaPicker
          title={PICKER_TITLES[picker.kind]}
          choices={library}
          selectedIds={pickedIdsFor(picker, content)}
          multiple={picker.kind === 'gallery'}
          onConfirm={(ids) => update(applyPickTo(picker, content, ids))}
          onClose={() => setPicker(null)}
          onUploaded={(asset) => setLibrary((current) => [asset, ...current])}
        />
      ) : null}
    </div>
  )
}
