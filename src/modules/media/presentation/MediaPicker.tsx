'use client'

import {
  Alert,
  Button,
  CheckIcon,
  CloseIcon,
  inputClassName,
  SearchIcon,
  UploadIcon,
} from '@shared/ui'
import Image from 'next/image'
import { useEffect, useId, useRef, useState } from 'react'

import { ACCEPTED_IMAGE_TYPES, type MediaChoice } from '../domain/media'
import { registerUploadAction } from './mediaActions'
import { uploadImage } from './uploadImage'

type MediaPickerProps = {
  readonly title: string
  readonly choices: readonly MediaChoice[]
  readonly selectedIds: readonly string[]
  readonly multiple: boolean
  readonly onConfirm: (ids: readonly string[]) => void
  readonly onClose: () => void
  readonly onUploaded: (asset: MediaChoice) => void
}

const matches = (choice: MediaChoice, search: string): boolean => {
  const term = search.trim().toLowerCase()
  return (
    term === '' ||
    choice.filename.toLowerCase().includes(term) ||
    choice.altText.toLowerCase().includes(term)
  )
}

/** Chooses images from the library, or uploads new ones, inside a modal dialog. */
export const MediaPicker = ({
  title,
  choices,
  selectedIds,
  multiple,
  onConfirm,
  onClose,
  onUploaded,
}: MediaPickerProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const uploadId = useId()
  const [selected, setSelected] = useState<readonly string[]>(selectedIds)
  const [search, setSearch] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const toggle = (id: string) => {
    if (!multiple) {
      setSelected([id])
      return
    }
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    )
  }

  const upload = async (files: readonly File[]) => {
    setIsUploading(true)
    setProblem(null)
    for (const file of files) {
      const sent = await uploadImage(file)
      const registered = sent.ok ? await registerUploadAction(sent.file) : sent
      if (!registered.ok) {
        setProblem(registered.message)
        continue
      }
      onUploaded(registered.asset)
      toggle(registered.asset.id)
    }
    setIsUploading(false)
  }

  const visible = choices.filter((choice) => matches(choice, search))

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${uploadId}-title`}
      onClose={onClose}
      className="m-auto w-[min(960px,calc(100vw-48px))] rounded-card border border-line-subtle bg-surface-panel p-0 text-content-primary backdrop:bg-surface-overlay"
    >
      <div className="flex max-h-[80vh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line-subtle px-6 py-4">
          <h2
            id={`${uploadId}-title`}
            className="font-display text-admin-section font-semibold"
          >
            {title}
          </h2>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => dialogRef.current?.close()}
            className="flex size-8 items-center justify-center rounded-control text-content-secondary hover:text-content-primary"
          >
            <CloseIcon />
          </button>
        </header>
        <div className="flex flex-wrap items-center gap-3 px-6 py-4">
          <div className="relative min-w-60 flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-content-tertiary" />
            <label htmlFor={`${uploadId}-search`} className="sr-only">
              Buscar imagen
            </label>
            <input
              id={`${uploadId}-search`}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre o texto alternativo"
              className={`${inputClassName} pl-11`}
            />
          </div>
          <label
            htmlFor={`${uploadId}-file`}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-line-strong px-5 text-admin-body font-semibold hover:border-content-primary"
          >
            <UploadIcon />
            {isUploading ? 'Subiendo…' : 'Subir nuevas'}
          </label>
          <input
            id={`${uploadId}-file`}
            type="file"
            multiple={multiple}
            accept={ACCEPTED_IMAGE_TYPES.join(',')}
            disabled={isUploading}
            className="sr-only"
            onChange={(event) => {
              void upload([...(event.target.files ?? [])])
              event.target.value = ''
            }}
          />
        </div>
        {problem ? (
          <div className="px-6 pb-3">
            <Alert tone="error">{problem}</Alert>
          </div>
        ) : null}
        <div className="flex-1 overflow-y-auto px-6 pb-4">
          {visible.length === 0 ? (
            <p className="py-10 text-center text-admin-body text-content-secondary">
              {choices.length === 0
                ? 'La biblioteca está vacía. Sube la primera imagen.'
                : 'Ninguna imagen coincide con la búsqueda.'}
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {visible.map((choice) => {
                const isSelected = selected.includes(choice.id)
                return (
                  <li key={choice.id}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggle(choice.id)}
                      className="flex w-full flex-col gap-2 text-left"
                    >
                      <span
                        className={`relative block overflow-hidden rounded-image border-2 ${
                          isSelected
                            ? 'border-line-focus'
                            : 'border-transparent'
                        }`}
                      >
                        <Image
                          src={choice.url}
                          alt={choice.altText}
                          width={choice.width}
                          height={choice.height}
                          sizes="200px"
                          className="aspect-[3/2] w-full object-cover"
                        />
                        {isSelected ? (
                          <span className="absolute top-2 left-2 flex size-6 items-center justify-center rounded-control bg-content-accent text-surface-app">
                            <CheckIcon width={16} height={16} />
                          </span>
                        ) : null}
                      </span>
                      <span className="truncate text-admin-small">
                        {choice.filename}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <footer className="flex items-center justify-between gap-4 border-t border-line-subtle px-6 py-4">
          <span className="text-admin-small text-content-tertiary">
            {selected.length === 1
              ? '1 imagen elegida'
              : `${selected.length} imágenes elegidas`}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => dialogRef.current?.close()}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={selected.length === 0}
              onClick={() => {
                onConfirm(selected)
                dialogRef.current?.close()
              }}
            >
              {multiple ? 'Agregar' : 'Usar esta imagen'}
            </Button>
          </div>
        </footer>
      </div>
    </dialog>
  )
}
