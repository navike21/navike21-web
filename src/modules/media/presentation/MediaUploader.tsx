'use client'

import { Alert, UploadIcon } from '@shared/ui'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type DragEvent } from 'react'

import { ACCEPTED_IMAGE_TYPES } from '../domain/media'
import { registerUploadAction } from './mediaActions'
import { uploadImage } from './uploadImage'

export const MEDIA_UPLOAD_INPUT_ID = 'media-upload-input'

type UploadReport = {
  readonly uploaded: number
  readonly problems: readonly string[]
}

const uploadOne = async (file: File): Promise<string | null> => {
  const sent = await uploadImage(file)
  if (!sent.ok) return sent.message
  const registered = await registerUploadAction(sent.file)
  return registered.ok ? null : `${file.name}: ${registered.message}`
}

export const MediaUploader = () => {
  const router = useRouter()
  const [isDragging, setIsDragging] = useState(false)
  const [pending, setPending] = useState(0)
  const [report, setReport] = useState<UploadReport | null>(null)
  const [, startTransition] = useTransition()

  const uploadFiles = async (files: readonly File[]) => {
    if (files.length === 0) return
    setReport(null)
    setPending(files.length)
    const problems: string[] = []
    // One at a time keeps memory low with big camera photos.
    for (const file of files) {
      const problem = await uploadOne(file)
      if (problem) problems.push(problem)
      setPending((count) => count - 1)
    }
    setReport({ uploaded: files.length - problems.length, problems })
    startTransition(() => router.refresh())
  }

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setIsDragging(false)
    void uploadFiles([...event.dataTransfer.files])
  }

  const isUploading = pending > 0

  return (
    <div className="flex flex-col gap-3">
      {/* Dropping files is a shortcut; the file input below stays the keyboard path. */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <label
        htmlFor={MEDIA_UPLOAD_INPUT_ID}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer items-center gap-4 rounded-card border border-dashed px-5 py-4 transition-colors ${
          isDragging
            ? 'border-line-focus bg-surface-selection'
            : 'border-line-base hover:border-line-strong'
        }`}
      >
        <span className="flex size-10 items-center justify-center rounded-field bg-surface-field text-content-accent">
          <UploadIcon />
        </span>
        <span className="flex flex-col">
          <span className="text-admin-body font-medium">
            {isUploading
              ? `Subiendo… faltan ${pending}`
              : 'Arrastra imágenes aquí o elige desde tu equipo'}
          </span>
          <span className="text-admin-small text-content-tertiary">
            JPG, PNG, WebP o AVIF de hasta 8 MB cada una
          </span>
        </span>
      </label>
      <input
        id={MEDIA_UPLOAD_INPUT_ID}
        type="file"
        multiple
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        disabled={isUploading}
        className="sr-only"
        onChange={(event) => {
          void uploadFiles([...(event.target.files ?? [])])
          event.target.value = ''
        }}
      />
      {report && report.uploaded > 0 ? (
        <Alert tone="success">
          {report.uploaded === 1
            ? 'Subimos 1 imagen. Agrégale su texto alternativo.'
            : `Subimos ${report.uploaded} imágenes. Agrégales su texto alternativo.`}
        </Alert>
      ) : null}
      {report && report.problems.length > 0 ? (
        <Alert tone="error">
          <ul className="flex flex-col gap-1">
            {report.problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </Alert>
      ) : null}
    </div>
  )
}
