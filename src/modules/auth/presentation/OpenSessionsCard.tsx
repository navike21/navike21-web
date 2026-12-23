'use client'

import {
  Button,
  cardClassName,
  GlobeIcon,
  IDLE_FORM_STATE,
  LogOutIcon,
  StatusChip,
} from '@shared/ui'
import { useActionState } from 'react'

import { closeSessionAction } from './accountActions'

export type OpenSessionRow = {
  readonly id: string
  readonly device: string
  /** "Lima · hace 3 días". */
  readonly detail: string
  readonly current: boolean
}

const CloseSessionButton = ({ row }: { readonly row: OpenSessionRow }) => {
  const [state, formAction, pending] = useActionState(
    closeSessionAction,
    IDLE_FORM_STATE,
  )
  return (
    <form action={formAction} className="flex items-center gap-3">
      {state.status === 'error' ? (
        <p role="alert" className="text-admin-small text-status-error">
          {state.message}
        </p>
      ) : null}
      <input type="hidden" name="sessionId" value={row.id} />
      <Button
        type="submit"
        variant="ghost"
        size="sm"
        icon={<LogOutIcon />}
        loading={pending}
        loadingLabel="Cerrando…"
        aria-label={`Cerrar sesión en ${row.device}`}
      >
        Cerrar sesión
      </Button>
    </form>
  )
}

export const OpenSessionsCard = ({
  sessions,
}: {
  readonly sessions: readonly OpenSessionRow[]
}) => (
  <ul className={cardClassName}>
    {sessions.map((row) => (
      <li key={row.id} className="flex items-center gap-4">
        <GlobeIcon
          className={
            row.current ? 'text-content-accent' : 'text-content-secondary'
          }
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-admin-body font-medium">{row.device}</p>
            {row.current ? <StatusChip tone="success" label="Activo" /> : null}
          </div>
          <p className="text-admin-small text-content-tertiary">{row.detail}</p>
        </div>
        {row.current ? null : <CloseSessionButton row={row} />}
      </li>
    ))}
  </ul>
)
