import type { Route } from 'next'

import { MESSAGE_LIMITS } from '../domain/message'
import type { MessageFilter } from '../domain/messagePorts'

export const MESSAGE_FILTERS = ['new', 'all', 'replied', 'archived'] as const

const FILTER_PARAM: Record<MessageFilter, string> = {
  new: 'nuevos',
  all: 'todos',
  replied: 'respondidos',
  archived: 'archivados',
}

export const FILTER_LABELS: Record<MessageFilter, string> = {
  new: 'Nuevos',
  all: 'Todos',
  replied: 'Respondidos',
  archived: 'Archivados',
}

export type InboxView = {
  readonly filter: MessageFilter
  readonly search: string
  readonly selectedId: string | null
}

export type InboxSearchParams = Readonly<
  Record<string, string | string[] | undefined>
>

const single = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const parseInboxSearchParams = (
  params: InboxSearchParams,
): InboxView => {
  const filter = single(params['estado'])
  const id = single(params['id']) ?? ''
  return {
    filter:
      MESSAGE_FILTERS.find((key) => FILTER_PARAM[key] === filter) ?? 'all',
    search: single(params['q'])?.trim().slice(0, MESSAGE_LIMITS.search) ?? '',
    selectedId: UUID_PATTERN.test(id) ? id.toLowerCase() : null,
  }
}

export const INBOX_PATH = '/admin/mensajes'

export const buildInboxHref = (view: InboxView): Route => {
  const params = new URLSearchParams()
  if (view.filter !== 'all') params.set('estado', FILTER_PARAM[view.filter])
  if (view.search !== '') params.set('q', view.search)
  if (view.selectedId) params.set('id', view.selectedId)
  const search = params.toString()
  return search === '' ? INBOX_PATH : `${INBOX_PATH}?${search}`
}
