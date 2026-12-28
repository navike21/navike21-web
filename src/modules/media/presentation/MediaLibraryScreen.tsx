import 'server-only'
import { requireUser } from '@modules/auth'
import { Alert, buttonStyles, UploadIcon } from '@shared/ui'
import type { Route } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { getMediaDetail, listMedia } from '../application/mediaUseCases'
import { getMediaDeps, isMediaStorageConfigured } from '../composition'
import { STORAGE_QUOTA_BYTES, type MediaAsset } from '../domain/media'
import { MediaDetailPanel } from './MediaDetailPanel'
import { MediaFilters } from './MediaFilters'
import { formatBytes } from './mediaFormat'
import {
  buildMediaHref,
  parseMediaSearchParams,
  type MediaSearchParams,
} from './mediaSearchParams'
import { MEDIA_UPLOAD_INPUT_ID, MediaUploader } from './MediaUploader'

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const Header = ({ canUpload }: { readonly canUpload: boolean }) => (
  <header className="flex flex-wrap items-end justify-between gap-6">
    <div className="flex max-w-2xl flex-col gap-2">
      <p className="font-mono text-admin-label text-content-tertiary uppercase">
        Medios
      </p>
      <h1 className="font-display text-admin-title font-light">Biblioteca</h1>
      <p className="text-admin-body text-content-secondary">
        Todas las imágenes de la web en un solo lugar. Se guardan en Vercel Blob
        y cada una lleva su texto alternativo.
      </p>
    </div>
    {canUpload ? (
      <label
        htmlFor={MEDIA_UPLOAD_INPUT_ID}
        className={`${buttonStyles()} cursor-pointer`}
      >
        <UploadIcon />
        Subir imágenes
      </label>
    ) : null}
  </header>
)

const StorageMeter = ({ usedBytes }: { readonly usedBytes: number }) => {
  const percent = Math.min(100, (usedBytes / STORAGE_QUOTA_BYTES) * 100)
  return (
    <div className="flex min-w-56 flex-col gap-2">
      <div className="flex justify-between gap-4 text-admin-small">
        <span className="text-content-tertiary">Espacio usado</span>
        <span>
          {formatBytes(usedBytes)} de {formatBytes(STORAGE_QUOTA_BYTES)}
        </span>
      </div>
      <div
        aria-hidden="true"
        className="h-1.5 overflow-hidden rounded-full bg-surface-elevated"
      >
        <div
          className="h-full rounded-full bg-gradient-brand"
          style={{ width: `${Math.max(percent, 1)}%` }}
        />
      </div>
    </div>
  )
}

const MediaTile = ({
  asset,
  href,
  isSelected,
}: {
  readonly asset: MediaAsset
  readonly href: Route
  readonly isSelected: boolean
}) => (
  <li>
    <Link
      href={href}
      scroll={false}
      aria-current={isSelected ? 'true' : undefined}
      className="group flex flex-col gap-2"
    >
      <span
        className={`relative block overflow-hidden rounded-image border-2 ${
          isSelected ? 'border-line-focus' : 'border-transparent'
        }`}
      >
        <Image
          src={asset.url}
          alt={asset.altText}
          width={asset.width}
          height={asset.height}
          sizes="(min-width: 1440px) 200px, 25vw"
          className="aspect-[3/2] w-full bg-surface-field object-contain p-[6%] transition-opacity group-hover:opacity-90"
        />
        {asset.altText === '' ? (
          <span className="absolute bottom-2 left-2 rounded-full bg-status-warning-soft px-2 py-0.5 text-admin-small text-status-warning backdrop-blur">
            Sin texto alternativo
          </span>
        ) : null}
      </span>
      <span className="truncate text-admin-body">{asset.filename}</span>
      <span className="-mt-1 text-admin-small text-content-tertiary">
        {formatBytes(asset.sizeBytes)}
      </span>
    </Link>
  </li>
)

type MediaLibraryScreenProps = {
  readonly searchParams: MediaSearchParams
}

export const MediaLibraryScreen = async ({
  searchParams,
}: MediaLibraryScreenProps) => {
  await requireUser()

  if (!isMediaStorageConfigured()) {
    return (
      <div className="flex flex-col gap-8">
        <Header canUpload={false} />
        <Alert tone="warning">
          Falta conectar un almacén de Vercel Blob a este proyecto. Cuando esté
          conectado, aquí vas a poder subir y ordenar las imágenes.
        </Alert>
      </div>
    )
  }

  const { selectedId, ...query } = parseMediaSearchParams(searchParams)
  const deps = getMediaDeps()
  const [library, detail] = await Promise.all([
    listMedia(deps, query),
    selectedId && UUID_PATTERN.test(selectedId)
      ? getMediaDetail(deps, selectedId)
      : Promise.resolve(null),
  ])
  const closeHref = buildMediaHref(query)

  return (
    <div className="flex flex-col gap-8">
      <Header canUpload />
      <div className="flex flex-wrap items-end justify-between gap-6">
        <MediaFilters query={query} />
        <StorageMeter usedBytes={library.totalBytes} />
      </div>
      <div
        className={`grid items-start gap-6 ${
          detail ? 'xl:grid-cols-[1fr_340px]' : ''
        }`}
      >
        <div className="flex flex-col gap-6">
          <MediaUploader />
          {library.assets.length === 0 ? (
            <p className="rounded-card border border-line-subtle bg-surface-panel px-6 py-10 text-center text-admin-body text-content-secondary">
              {query.search === '' && query.usage === 'all'
                ? 'Todavía no hay imágenes. Sube la primera.'
                : 'Ninguna imagen coincide con la búsqueda.'}
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 2xl:grid-cols-4">
              {library.assets.map((asset) => (
                <MediaTile
                  key={asset.id}
                  asset={asset}
                  href={buildMediaHref(query, asset.id)}
                  isSelected={asset.id === detail?.asset.id}
                />
              ))}
            </ul>
          )}
          <p className="text-admin-small text-content-tertiary">
            {library.assets.length}{' '}
            {library.assets.length === 1 ? 'imagen' : 'imágenes'}
          </p>
        </div>
        {detail ? (
          <MediaDetailPanel
            asset={detail.asset}
            references={detail.references}
            closeHref={closeHref}
          />
        ) : null}
      </div>
    </div>
  )
}
