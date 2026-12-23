'use client'

import { MediaPicker, type MediaChoice } from '@modules/media/client'
import { Button, ImageIcon, TextField } from '@shared/ui'
import Image from 'next/image'
import { useState } from 'react'

import { CLIENT_LIMITS, type ClientContent } from '../domain/client'
import { deleteClientAction, saveClientAction } from './clientActions'
import { ItemDialog } from './ItemDialog'

const EMPTY: ClientContent = { name: '', siteUrl: null, logoMediaId: null }

type ClientDialogProps = {
  /** Null adds a new client. */
  readonly client: (ClientContent & { readonly id: string }) | null
  readonly choices: readonly MediaChoice[]
  readonly onClose: () => void
}

const LogoField = ({
  logo,
  onPick,
  onClear,
}: {
  readonly logo: MediaChoice | undefined
  readonly onPick: () => void
  readonly onClear: () => void
}) => (
  <fieldset className="flex flex-col gap-2">
    <legend className="mb-2 font-mono text-admin-label text-content-secondary uppercase">
      Logo
    </legend>
    <div className="flex items-center gap-4">
      <span className="flex h-20 w-40 shrink-0 items-center justify-center rounded-image bg-surface-field text-content-tertiary">
        {logo ? (
          <Image
            src={logo.url}
            alt={logo.altText}
            width={logo.width}
            height={logo.height}
            sizes="160px"
            className="max-h-14 w-auto max-w-32 object-contain"
          />
        ) : (
          <ImageIcon />
        )}
      </span>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={onPick}>
          {logo ? 'Reemplazar' : 'Elegir logo'}
        </Button>
        {logo ? (
          <Button variant="ghost" onClick={onClear}>
            Quitar
          </Button>
        ) : null}
      </div>
    </div>
    <p className="text-admin-small text-content-tertiary">
      PNG o WebP con fondo transparente. Sin logo, la web muestra el nombre.
    </p>
  </fieldset>
)

/** Add or edit one client: name, link and logo. */
export const ClientDialog = ({
  client,
  choices,
  onClose,
}: ClientDialogProps) => {
  const [content, setContent] = useState<ClientContent>(client ?? EMPTY)
  const [library, setLibrary] = useState(choices)
  const [isPicking, setIsPicking] = useState(false)
  const update = (change: Partial<ClientContent>) =>
    setContent((current) => ({ ...current, ...change }))
  const logo = library.find((choice) => choice.id === content.logoMediaId)

  return (
    <>
      <ItemDialog
        title={client ? 'Editar cliente' : 'Agregar cliente'}
        itemId={client?.id ?? null}
        save={saveClientAction}
        remove={deleteClientAction}
        removeTitle={`¿Eliminar ${client?.name ?? 'este cliente'}?`}
        removeDetail="Su logo sale de la web y queda libre en la biblioteca. Si solo quieres esconderlo, apaga «Visible en la web»."
        onClose={onClose}
      >
        {(errors) => (
          <>
            <input type="hidden" name="name" value={content.name} />
            <input type="hidden" name="siteUrl" value={content.siteUrl ?? ''} />
            <input
              type="hidden"
              name="logoMediaId"
              value={content.logoMediaId ?? ''}
            />
            <TextField
              id="client-name"
              label="Nombre"
              value={content.name}
              maxLength={CLIENT_LIMITS.name}
              error={errors['name']}
              hint="Se lee si el logo no carga."
              onChange={(name) => update({ name })}
            />
            <TextField
              id="client-site"
              label="Enlace (opcional)"
              value={content.siteUrl ?? ''}
              maxLength={CLIENT_LIMITS.siteUrl}
              error={errors['siteUrl']}
              placeholder="https://"
              onChange={(siteUrl) => update({ siteUrl })}
            />
            <LogoField
              logo={logo}
              onPick={() => setIsPicking(true)}
              onClear={() => update({ logoMediaId: null })}
            />
            {errors['logoMediaId'] ? (
              <p className="text-admin-small text-status-error">
                {errors['logoMediaId']}
              </p>
            ) : null}
          </>
        )}
      </ItemDialog>
      {isPicking ? (
        <MediaPicker
          title="Elegir logo del cliente"
          choices={library}
          selectedIds={content.logoMediaId ? [content.logoMediaId] : []}
          multiple={false}
          onConfirm={(ids) => update({ logoMediaId: ids[0] ?? null })}
          onClose={() => setIsPicking(false)}
          onUploaded={(asset) => setLibrary((current) => [asset, ...current])}
        />
      ) : null}
    </>
  )
}
