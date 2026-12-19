import Link from 'next/link'

import {
  initialsOf,
  SERVICE_LABELS,
  type ContactMessage,
} from '../domain/message'
import { formatListDate } from './messageLabels'
import { buildInboxHref, type InboxView } from './messageSearchParams'

type MessageListProps = {
  readonly messages: readonly ContactMessage[]
  readonly view: InboxView
  readonly now: Date
}

const EMPTY_TEXT: Record<InboxView['filter'], string> = {
  new: 'No hay mensajes nuevos.',
  all: 'Todavía no llegan mensajes del formulario.',
  replied: 'Aún no marcas mensajes como respondidos.',
  archived: 'No hay mensajes archivados.',
}

const MessageRow = ({
  message,
  view,
  now,
}: {
  readonly message: ContactMessage
  readonly view: InboxView
  readonly now: Date
}) => {
  const unread = message.status === 'new'
  const selected = view.selectedId === message.id
  return (
    <li>
      <Link
        href={buildInboxHref({ ...view, selectedId: message.id })}
        aria-current={selected ? 'true' : undefined}
        className={`flex gap-3 border-b border-line-subtle px-5 py-4 transition-colors hover:bg-state-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300 ${selected ? 'bg-surface-selection' : ''}`}
      >
        <span
          aria-hidden="true"
          className={`mt-2 size-1.5 shrink-0 rounded-full ${unread ? 'bg-cyan-300' : 'bg-transparent'}`}
        />
        <span
          aria-hidden="true"
          className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full text-admin-small font-semibold ${unread ? 'bg-gradient-button' : 'bg-surface-elevated'}`}
        >
          {initialsOf(message.name)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-baseline justify-between gap-3">
            <span
              className={`truncate text-admin-body ${unread ? 'font-medium text-content-primary' : 'text-content-primary'}`}
            >
              {unread ? <span className="sr-only">Nuevo: </span> : null}
              {message.name}
            </span>
            <span
              className={`shrink-0 text-admin-small ${unread ? 'text-content-accent' : 'text-content-tertiary'}`}
            >
              {formatListDate(message.createdAt, now)}
            </span>
          </span>
          <span className="text-admin-small text-content-tertiary">
            {SERVICE_LABELS[message.service]}
          </span>
          <span
            className={`line-clamp-2 text-admin-small ${unread ? 'text-content-secondary' : 'text-content-tertiary'}`}
          >
            {message.body}
          </span>
        </span>
      </Link>
    </li>
  )
}

export const MessageList = ({ messages, view, now }: MessageListProps) =>
  messages.length === 0 ? (
    <p className="px-6 py-10 text-center text-admin-body text-content-secondary">
      {view.search === ''
        ? EMPTY_TEXT[view.filter]
        : 'Ningún mensaje coincide con la búsqueda.'}
    </p>
  ) : (
    <ul aria-label="Mensajes" className="overflow-y-auto">
      {messages.map((message) => (
        <MessageRow key={message.id} message={message} view={view} now={now} />
      ))}
    </ul>
  )
