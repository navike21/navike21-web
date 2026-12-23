'use client'

import type { MediaChoice } from '@modules/media/client'
import {
  Alert,
  Button,
  IconButton,
  LinkIcon,
  OrderControls,
  PencilIcon,
  PlusIcon,
  Switch,
  toast,
  UploadIcon,
  useReorder,
} from '@shared/ui'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { type ReactNode, useCallback, useState, useTransition } from 'react'

import type { ClientContent } from '../domain/client'
import { reorderClientsAction, setClientVisibleAction } from './clientActions'
import { ClientDialog } from './ClientDialog'
import { ScreenHeader } from './ScreenHeader'

type ClientCard = ClientContent & {
  readonly id: string
  readonly visible: boolean
  /** "launion.edu.pe", or null for "Sin enlace". */
  readonly siteLabel: string | null
  readonly logo: MediaChoice | null
}

const DESCRIPTION =
  'Los logos aparecen en «Confían en nosotros» en el orden de esta lista. Apaga un cliente para ocultarlo sin borrarlo.'

type CardProps = {
  readonly client: ClientCard
  readonly order: {
    readonly isFirst: boolean
    readonly isLast: boolean
    readonly onMove: (offset: number) => void
  }
  readonly onEdit: () => void
  readonly onToggle: (visible: boolean) => void
}

const LogoBox = ({ client }: { readonly client: ClientCard }) => (
  <div className="flex h-24 items-center justify-center rounded-image bg-surface-field px-4">
    {client.logo ? (
      <Image
        src={client.logo.url}
        alt={client.logo.altText || client.name}
        width={client.logo.width}
        height={client.logo.height}
        sizes="200px"
        className="max-h-16 w-auto max-w-full object-contain"
      />
    ) : (
      <span className="truncate font-display text-[17px] font-medium tracking-[-0.01em] text-content-secondary">
        {client.name}
      </span>
    )}
  </div>
)

const Card = ({ client, order, onEdit, onToggle }: CardProps) => {
  const label = client.visible ? 'Visible en la web' : 'Oculto'
  return (
    <article
      className={`flex flex-col gap-3.5 rounded-card border border-line-subtle bg-surface-panel p-4 ${client.visible ? '' : 'opacity-60'}`}
    >
      <div className="flex items-center justify-between">
        <OrderControls title={client.name} {...order} />
        <IconButton size="sm" label={`Editar ${client.name}`} onClick={onEdit}>
          <PencilIcon width={16} height={16} />
        </IconButton>
      </div>
      <LogoBox client={client} />
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="truncate text-admin-body font-medium">{client.name}</h2>
        <p className="flex items-center gap-1.5 text-admin-small text-content-tertiary">
          <LinkIcon width={14} height={14} aria-hidden="true" />
          <span className="truncate">{client.siteLabel ?? 'Sin enlace'}</span>
        </p>
      </div>
      <div className="flex items-center justify-between border-t border-line-subtle pt-3">
        <span
          className={`text-admin-small ${client.visible ? 'text-content-secondary' : 'text-content-tertiary'}`}
        >
          {label}
        </span>
        <Switch
          checked={client.visible}
          aria-label={`Mostrar ${client.name} en la web`}
          onCheckedChange={onToggle}
        />
      </div>
    </article>
  )
}

const AddCard = ({ onAdd }: { readonly onAdd: () => void }) => (
  <button
    type="button"
    onClick={onAdd}
    className="flex min-h-66 flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line-base p-6 text-center transition-colors hover:border-line-focus hover:bg-state-hover focus-visible:outline-2 focus-visible:outline-cyan-300"
  >
    <UploadIcon className="text-content-accent" aria-hidden="true" />
    <span className="text-admin-body font-medium text-content-accent">
      Agregar cliente
    </span>
    <span className="max-w-45 text-admin-small text-content-tertiary">
      Logo en PNG o WebP con fondo transparente
    </span>
  </button>
)

/** Turns a client's visibility on or off, showing the change before the server answers. */
const useVisibility = () => {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [overrides, setOverrides] = useState<Readonly<Record<string, boolean>>>(
    {},
  )
  const isVisible = (client: ClientCard) =>
    overrides[client.id] ?? client.visible
  const toggle = (id: string, visible: boolean) => {
    setOverrides((current) => ({ ...current, [id]: visible }))
    void setClientVisibleAction(id, visible).then((state) => {
      if (state.status === 'error') {
        toast.error(state.message ?? 'No pudimos guardar el cambio.')
        setOverrides((current) => ({ ...current, [id]: !visible }))
      }
      startTransition(() => router.refresh())
      return state
    })
  }
  return { isVisible, toggle }
}

type ClientsBoardProps = {
  readonly clients: readonly ClientCard[]
  readonly choices: readonly MediaChoice[]
  /** The tab links, rendered by the server. */
  readonly tabs: ReactNode
}

/** /admin/clientes: the logos of «Confían en nosotros», as cards in their order. */
export const ClientsBoard = ({ clients, choices, tabs }: ClientsBoardProps) => {
  const { order, dragged, problem, moveBy, dragProps } = useReorder(
    clients.map((client) => client.id),
    reorderClientsAction,
  )
  const { isVisible, toggle } = useVisibility()
  const [editing, setEditing] = useState<string | null>(null)
  const close = useCallback(() => setEditing(null), [])
  const byId = new Map(clients.map((client) => [client.id, client]))
  const current = editing && editing !== 'new' ? byId.get(editing) : undefined

  return (
    <div className="flex flex-col gap-7">
      <ScreenHeader
        description={DESCRIPTION}
        action={
          <Button icon={<PlusIcon />} onClick={() => setEditing('new')}>
            Agregar cliente
          </Button>
        }
      />
      {tabs}
      {problem ? <Alert tone="error">{problem}</Alert> : null}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {order.map((id, index) => {
          const client = byId.get(id)
          if (!client) return null
          return (
            <div
              key={id}
              {...dragProps(id)}
              className={dragged === id ? 'opacity-50' : undefined}
            >
              <Card
                client={{ ...client, visible: isVisible(client) }}
                order={{
                  isFirst: index === 0,
                  isLast: index === order.length - 1,
                  onMove: (offset) => moveBy(id, offset),
                }}
                onEdit={() => setEditing(id)}
                onToggle={(visible) => toggle(id, visible)}
              />
            </div>
          )
        })}
        <AddCard onAdd={() => setEditing('new')} />
      </div>
      {editing ? (
        <ClientDialog
          key={editing}
          client={current ?? null}
          choices={choices}
          onClose={close}
        />
      ) : null}
    </div>
  )
}
