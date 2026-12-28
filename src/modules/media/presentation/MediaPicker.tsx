'use client'

import {
  Alert,
  Button,
  buttonStyles,
  CheckIcon,
  Dialog,
  inputClassName,
  SearchIcon,
  UploadIcon,
} from '@shared/ui'
import Image from 'next/image'
import { useId, useState } from 'react'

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
  const uploadId = useId()
  const [selected, setSelected] = useState<readonly string[]>(selectedIds)
  const [search, setSearch] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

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
    <Dialog
      open
      onClose={onClose}
      title={title}
      size="lg"
      footer={
        <>
          <span className="mr-auto text-admin-small text-content-tertiary">
            {selected.length === 1
              ? '1 imagen elegida'
              : `${selected.length} imágenes elegidas`}
          </span>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="button"
            disabled={selected.length === 0}
            onClick={() => {
              onConfirm(selected)
              onClose()
            }}
          >
            {multiple ? 'Agregar' : 'Usar esta imagen'}
          </Button>
        </>
      }
    >
      <div className="sticky top-0 z-10 -mx-6 flex flex-wrap items-center gap-3 bg-surface-panel px-6 py-2">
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
          className={`${buttonStyles({ variant: 'secondary' })} cursor-pointer has-[+input:focus-visible]:outline-2 has-[+input:focus-visible]:-outline-offset-2 has-[+input:focus-visible]:outline-cyan-300`}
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
      {problem ? <Alert tone="error">{problem}</Alert> : null}
      <div>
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
                        isSelected ? 'border-line-focus' : 'border-transparent'
                      }`}
                    >
                      <Image
                        src={choice.url}
                        alt={choice.altText}
                        width={choice.width}
                        height={choice.height}
                        sizes="200px"
                        className="aspect-[3/2] w-full bg-surface-field object-contain p-[6%]"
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
    </Dialog>
  )
}
