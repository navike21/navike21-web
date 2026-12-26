import 'server-only'
import { canManageUsers, requireUser } from '@modules/auth'
import Link from 'next/link'

import { listInbox, openMessage } from '../application/contactUseCases'
import { getContactDeps } from '../composition'
import { InboxSearch } from './InboxSearch'
import { MessageDetail } from './MessageDetail'
import { MessageList } from './MessageList'
import {
  buildInboxHref,
  FILTER_LABELS,
  MESSAGE_FILTERS,
  parseInboxSearchParams,
  type InboxSearchParams,
  type InboxView,
} from './messageSearchParams'

const FilterTabs = ({
  view,
  counts,
}: {
  readonly view: InboxView
  readonly counts: Readonly<Record<InboxView['filter'], number>>
}) => (
  <nav
    aria-label="Filtrar mensajes"
    className="flex gap-5 border-b border-line-subtle"
  >
    {MESSAGE_FILTERS.map((filter) => {
      const active = view.filter === filter
      const showCount = filter === 'new' || filter === 'all'
      return (
        <Link
          key={filter}
          href={buildInboxHref({ ...view, filter, selectedId: null })}
          aria-current={active ? 'page' : undefined}
          className={`-mb-px border-b-2 pt-2.5 pb-2.5 text-admin-body font-medium whitespace-nowrap ${active ? 'border-line-focus text-content-primary' : 'border-transparent text-content-tertiary hover:text-content-primary'}`}
        >
          {FILTER_LABELS[filter]}
          {showCount ? ` · ${counts[filter]}` : null}
        </Link>
      )
    })}
  </nav>
)

type MessagesScreenProps = {
  readonly searchParams: InboxSearchParams
}

/** Inbox of the contact form: list on the left, the open message on the right. */
export const MessagesScreen = async ({ searchParams }: MessagesScreenProps) => {
  const user = await requireUser()
  const view = parseInboxSearchParams(searchParams)
  const deps = getContactDeps()
  const selected = view.selectedId
    ? await openMessage(deps, view.selectedId)
    : null
  const { messages, counts } = await listInbox(deps, {
    filter: view.filter,
    search: view.search,
  })
  const now = new Date()

  return (
    <div className="-mx-10 -my-10 grid min-h-dvh grid-cols-[420px_1fr]">
      <section
        aria-label="Bandeja"
        className="flex h-dvh flex-col border-r border-line-subtle"
      >
        <header className="flex flex-col gap-4 px-6 pt-10">
          <p className="font-mono text-admin-label text-content-tertiary uppercase">
            Contactos
          </p>
          <h1 className="font-display text-admin-title font-light">Mensajes</h1>
          <InboxSearch view={view} />
          <FilterTabs view={view} counts={counts} />
        </header>
        <MessageList messages={messages} view={view} now={now} />
      </section>
      <div className="px-12 pt-10 pb-12">
        {selected ? (
          <MessageDetail
            message={selected}
            now={now}
            canDelete={canManageUsers(user.role)}
          />
        ) : (
          <p className="pt-24 text-center text-admin-body text-content-secondary">
            {view.selectedId
              ? 'Ese mensaje ya no existe.'
              : 'Elige un mensaje de la lista para leerlo.'}
          </p>
        )}
      </div>
    </div>
  )
}
