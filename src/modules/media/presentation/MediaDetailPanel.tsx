'use client'

import {
  Alert,
  buttonStyles,
  ChevronRightIcon,
  CloseIcon,
  FolderIcon,
  IDLE_FORM_STATE,
  InfoIcon,
  LinkIcon,
  SubmitButton,
  SwapIcon,
  TrashIcon,
} from '@shared/ui'
import type { Route } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useState, useTransition } from 'react'

import {
  ACCEPTED_IMAGE_TYPES,
  ALT_TEXT_MAX_LENGTH,
  type MediaAsset,
  type MediaReference,
} from '../domain/media'
import {
  deleteMediaAction,
  replaceMediaAction,
  updateAltTextAction,
} from './mediaActions'
import { formatBytes, formatUploadDate } from './mediaFormat'
import { uploadImage } from './uploadImage'

/** References always point inside the manager. */
const isAdminRoute = (href: string): href is Route => href.startsWith('/admin/')

type MediaDetailPanelProps = {
  readonly asset: MediaAsset
  readonly references: readonly MediaReference[]
  readonly closeHref: Route
}

const smallButton =
  'inline-flex h-9 items-center gap-2 rounded-full border border-line-strong px-4 text-admin-small font-semibold hover:border-content-primary disabled:cursor-not-allowed disabled:opacity-50'

const AltTextForm = ({ asset }: { readonly asset: MediaAsset }) => {
  const [state, formAction] = useActionState(
    updateAltTextAction,
    IDLE_FORM_STATE,
  )
  const [altText, setAltText] = useState(asset.altText)
  const error = state.fieldErrors?.['altText']

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={asset.id} />
      <label
        htmlFor="media-alt-text"
        className="font-mono text-admin-label text-content-secondary uppercase"
      >
        Texto alternativo
      </label>
      <textarea
        id="media-alt-text"
        name="altText"
        rows={3}
        maxLength={ALT_TEXT_MAX_LENGTH}
        value={altText}
        onChange={(event) => setAltText(event.target.value)}
        placeholder="Describe lo que se ve, para quien no puede ver la imagen"
        aria-invalid={Boolean(error)}
        className="w-full resize-none rounded-field border border-line-subtle bg-surface-field px-4 py-3 text-admin-body text-content-primary placeholder:text-content-tertiary focus:border-line-focus focus:outline-none"
      />
      <div className="flex items-center justify-between gap-3">
        <SubmitButton pendingLabel="Guardando…">Guardar texto</SubmitButton>
        <span className="text-admin-small text-content-tertiary">
          {altText.length} / {ALT_TEXT_MAX_LENGTH}
        </span>
      </div>
      {state.message || error ? (
        <Alert tone={state.status === 'success' ? 'success' : 'error'}>
          {state.message ?? error}
        </Alert>
      ) : null}
    </form>
  )
}

const ReplaceButton = ({ asset }: { readonly asset: MediaAsset }) => {
  const router = useRouter()
  const [message, setMessage] = useState<string | null>(null)
  const [isWorking, setIsWorking] = useState(false)
  const [, startTransition] = useTransition()
  const inputId = `media-replace-${asset.id}`

  const replace = async (file: File) => {
    setIsWorking(true)
    setMessage(null)
    const sent = await uploadImage(file)
    const result = sent.ok
      ? await replaceMediaAction({ ...sent.file, id: asset.id })
      : sent
    setIsWorking(false)
    if (!result.ok) {
      setMessage(result.message)
      return
    }
    startTransition(() => router.refresh())
  }

  return (
    <>
      <label
        htmlFor={inputId}
        className={`${smallButton} cursor-pointer`}
        aria-disabled={isWorking}
      >
        <SwapIcon width={16} height={16} />
        {isWorking ? 'Reemplazando…' : 'Reemplazar'}
      </label>
      <input
        id={inputId}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        disabled={isWorking}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) void replace(file)
        }}
      />
      {message ? (
        <div className="basis-full">
          <Alert tone="error">{message}</Alert>
        </div>
      ) : null}
    </>
  )
}

const CopyLinkButton = ({ url }: { readonly url: string }) => {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className={smallButton}
      onClick={() => {
        void navigator.clipboard.writeText(url).then(() => setCopied(true))
      }}
    >
      <LinkIcon width={16} height={16} />
      {copied ? 'Enlace copiado' : 'Copiar enlace'}
    </button>
  )
}

const DeleteForm = ({
  asset,
  isUsed,
  closeHref,
}: {
  readonly asset: MediaAsset
  readonly isUsed: boolean
  readonly closeHref: Route
}) => {
  const router = useRouter()
  const [state, formAction] = useActionState(deleteMediaAction, IDLE_FORM_STATE)
  const [isConfirming, setIsConfirming] = useState(false)

  useEffect(() => {
    if (state.status === 'success') router.replace(closeHref)
  }, [state.status, router, closeHref])

  if (!isConfirming) {
    return (
      <button
        type="button"
        disabled={isUsed}
        onClick={() => setIsConfirming(true)}
        className="inline-flex h-9 w-fit items-center gap-2 rounded-full bg-status-error-soft px-4 text-admin-small font-semibold text-status-error disabled:cursor-not-allowed disabled:opacity-50"
      >
        <TrashIcon width={16} height={16} />
        Borrar
      </button>
    )
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={asset.id} />
      <p className="text-admin-small text-content-secondary">
        La imagen se borra para siempre y su enlace deja de funcionar.
      </p>
      <div className="flex gap-2">
        <SubmitButton pendingLabel="Borrando…">Sí, borrar</SubmitButton>
        <button
          type="button"
          className={buttonStyles({ variant: 'ghost' })}
          onClick={() => setIsConfirming(false)}
        >
          Cancelar
        </button>
      </div>
      {state.status === 'error' && state.message ? (
        <Alert tone="error">{state.message}</Alert>
      ) : null}
    </form>
  )
}

export const MediaDetailPanel = ({
  asset,
  references,
  closeHref,
}: MediaDetailPanelProps) => {
  const isUsed = references.length > 0
  const uploader = asset.uploadedBy
    ? ` · subida por ${asset.uploadedBy.name}`
    : ''

  return (
    <aside
      aria-label="Detalle de la imagen"
      className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-panel p-5"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-admin-section font-semibold">
          Detalle
        </h2>
        <Link
          href={closeHref}
          aria-label="Cerrar detalle"
          className="flex size-8 items-center justify-center rounded-control text-content-secondary hover:text-content-primary"
        >
          <CloseIcon />
        </Link>
      </div>
      <Image
        src={asset.url}
        alt={asset.altText}
        width={asset.width}
        height={asset.height}
        sizes="340px"
        className="aspect-[3/2] w-full rounded-image object-cover"
      />
      <div>
        <p className="text-admin-body font-medium break-all">
          {asset.filename}
        </p>
        <p className="text-admin-small text-content-secondary">
          {asset.width} × {asset.height} · {formatBytes(asset.sizeBytes)}
          {uploader} el {formatUploadDate(asset.createdAt)}
        </p>
      </div>
      <AltTextForm key={asset.id} asset={asset} />
      <div className="flex flex-col gap-2">
        <p className="font-mono text-admin-label text-content-secondary uppercase">
          Se usa en
        </p>
        {isUsed ? (
          <ul className="flex flex-col gap-2">
            {references.map((reference) => (
              <li key={`${reference.ownerId}-${reference.label}`}>
                <Link
                  href={
                    isAdminRoute(reference.href) ? reference.href : '/admin'
                  }
                  className="flex items-center gap-3 rounded-field border border-line-subtle px-4 py-3 text-admin-body hover:border-line-strong"
                >
                  <FolderIcon width={16} height={16} />
                  <span className="flex-1">{reference.label}</span>
                  <ChevronRightIcon width={16} height={16} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-admin-small text-content-tertiary">
            Todavía no se usa en ninguna página.
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <ReplaceButton asset={asset} />
        <CopyLinkButton url={asset.url} />
      </div>
      <DeleteForm
        key={asset.id}
        asset={asset}
        isUsed={isUsed}
        closeHref={closeHref}
      />
      {isUsed ? (
        <p className="flex items-start gap-2 text-admin-small text-content-tertiary">
          <InfoIcon width={16} height={16} className="mt-0.5 shrink-0" />
          No se puede borrar mientras se use en{' '}
          {references.length === 1 ? '1 lugar' : `${references.length} lugares`}
          . Reemplázala primero.
        </p>
      ) : null}
    </aside>
  )
}
