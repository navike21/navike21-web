'use client'

import {
  Alert,
  Button,
  Checkbox,
  Field,
  type FormState,
  IDLE_FORM_STATE,
  inputClassName,
  Select,
  SubmitButton,
  toast,
  UploadIcon,
} from '@shared/ui'
import { useActionState, useRef, useState } from 'react'

import {
  ACCEPTED_VIDEO_TYPES,
  VIDEO_CATEGORIES,
  VIDEO_LIMITS,
  type VideoFile,
} from '../domain/scheduledVideo'
import { uploadVideoFile } from './uploadVideoFile'
import { scheduleVideoAction } from './youtubeActions'
import { CATEGORY_LABELS, formatSize } from './youtubeLabels'

const CATEGORY_OPTIONS = VIDEO_CATEGORIES.map((value) => ({
  value,
  label: CATEGORY_LABELS[value],
}))

const textareaClassName =
  'min-h-28 w-full resize-y rounded-field border border-line-subtle bg-surface-field px-4 py-3 text-admin-body text-content-primary placeholder:text-content-tertiary focus:border-line-focus focus:outline-none aria-invalid:border-status-error'

type UploadState =
  | { readonly kind: 'empty' }
  | {
      readonly kind: 'uploading'
      readonly name: string
      readonly percentage: number
    }
  | { readonly kind: 'ready'; readonly file: VideoFile }
  | { readonly kind: 'error'; readonly message: string }

const FileFields = ({ file }: { readonly file: VideoFile }) => (
  <>
    <input type="hidden" name="fileUrl" value={file.url} />
    <input type="hidden" name="filePathname" value={file.pathname} />
    <input type="hidden" name="filename" value={file.filename} />
    <input type="hidden" name="contentType" value={file.contentType} />
    <input type="hidden" name="sizeBytes" value={file.sizeBytes} />
  </>
)

const uploadLabel = (upload: UploadState): string => {
  if (upload.kind === 'uploading') {
    return `Subiendo ${upload.name}… ${Math.round(upload.percentage)} %`
  }
  if (upload.kind === 'ready') {
    return `${upload.file.filename} · ${formatSize(upload.file.sizeBytes)}`
  }
  return 'MP4, MOV o WebM, hasta 256 MB. Para un Short, vertical y de hasta 3 minutos.'
}

/** Picks the video, sends it to Blob and schedules it with YouTube's details. */
export const ScheduleVideoForm = ({
  disabled,
}: {
  readonly disabled: boolean
}) => {
  const formRef = useRef<HTMLFormElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [upload, setUpload] = useState<UploadState>({ kind: 'empty' })
  const [state, action] = useActionState(
    async (previous: FormState, formData: FormData): Promise<FormState> => {
      const next = await scheduleVideoAction(previous, formData)
      if (next.status === 'success') {
        toast.success(next.message ?? 'Video programado.')
        formRef.current?.reset()
        setUpload({ kind: 'empty' })
      }
      return next
    },
    IDLE_FORM_STATE,
  )
  const errors = state.fieldErrors ?? {}

  const onPick = async (file: File | undefined) => {
    if (!file) return
    setUpload({ kind: 'uploading', name: file.name, percentage: 0 })
    const outcome = await uploadVideoFile(file, (percentage) =>
      setUpload({ kind: 'uploading', name: file.name, percentage }),
    )
    setUpload(
      outcome.ok
        ? { kind: 'ready', file: outcome.file }
        : { kind: 'error', message: outcome.message },
    )
  }

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-5">
      <Field id="video-file" label="Video" error={errors['file']}>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            icon={<UploadIcon width={16} height={16} />}
            disabled={disabled || upload.kind === 'uploading'}
            onClick={() => fileInputRef.current?.click()}
          >
            {upload.kind === 'ready' ? 'Cambiar video' : 'Elegir video'}
          </Button>
          <p className="text-admin-small text-content-tertiary">
            {uploadLabel(upload)}
          </p>
        </div>
        <input
          ref={fileInputRef}
          id="video-file"
          type="file"
          accept={ACCEPTED_VIDEO_TYPES.join(',')}
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => void onPick(event.target.files?.[0])}
        />
        {upload.kind === 'ready' ? <FileFields file={upload.file} /> : null}
      </Field>
      {upload.kind === 'error' ? (
        <Alert tone="error">{upload.message}</Alert>
      ) : null}

      <Field
        id="video-title"
        label="Título"
        error={errors['title']}
        hint="Hasta 100 caracteres. Para un Short, agrega #Shorts si quieres."
      >
        <input
          id="video-title"
          name="title"
          maxLength={VIDEO_LIMITS.title}
          required
          aria-invalid={Boolean(errors['title'])}
          className={inputClassName}
        />
      </Field>

      <Field
        id="video-description"
        label="Descripción"
        error={errors['description']}
      >
        <textarea
          id="video-description"
          name="description"
          aria-invalid={Boolean(errors['description'])}
          className={textareaClassName}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="video-tags"
          label="Etiquetas"
          error={errors['tags']}
          hint="Separadas por comas."
        >
          <input
            id="video-tags"
            name="tags"
            placeholder="desarrollo web, Lima, pymes"
            aria-invalid={Boolean(errors['tags'])}
            className={inputClassName}
          />
        </Field>
        <Field id="video-category" label="Categoría">
          <Select
            id="video-category"
            name="categoryId"
            options={CATEGORY_OPTIONS}
            defaultValue="28"
          />
        </Field>
      </div>

      <Field
        id="video-publish-at"
        label="Publicación (hora de Lima)"
        error={errors['publishAt']}
        hint="YouTube lo hace público solo a esa hora."
      >
        <input
          id="video-publish-at"
          name="publishAt"
          type="datetime-local"
          required
          aria-invalid={Boolean(errors['publishAt'])}
          className={inputClassName}
        />
      </Field>

      <div className="flex flex-col gap-3">
        <Checkbox name="madeForKids">Hecho para niños</Checkbox>
        <Checkbox name="containsSyntheticMedia">
          Tiene contenido alterado o sintético (IA realista)
        </Checkbox>
      </div>

      {state.status === 'error' && state.message ? (
        <Alert tone="error">{state.message}</Alert>
      ) : null}

      <div>
        <SubmitButton pendingLabel="Programando…">
          Programar en YouTube
        </SubmitButton>
      </div>
    </form>
  )
}
