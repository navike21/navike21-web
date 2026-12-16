import type { Route } from 'next'

import {
  DEFAULT_MEDIA_QUERY,
  type MediaQuery,
  type MediaSort,
  type MediaUsageFilter,
} from '../domain/media'

/** Spanish words in the address bar, domain values in the code. */
const USAGE_PARAM: Record<MediaUsageFilter, string> = {
  all: 'todo',
  used: 'en-uso',
  unused: 'sin-usar',
  missing_alt: 'sin-texto',
}

const SORT_PARAM: Record<MediaSort, string> = {
  recent: 'recientes',
  oldest: 'antiguas',
  name: 'nombre',
  size: 'peso',
}

export const USAGE_LABELS: Record<MediaUsageFilter, string> = {
  all: 'Todo',
  used: 'En uso',
  unused: 'Sin usar',
  missing_alt: 'Sin texto alternativo',
}

export const SORT_LABELS: Record<MediaSort, string> = {
  recent: 'Más recientes',
  oldest: 'Más antiguas',
  name: 'Nombre',
  size: 'Más pesadas',
}

const findKey = <TKey extends string>(
  map: Record<TKey, string>,
  value: string | undefined,
): TKey | undefined => {
  for (const key in map) {
    if (map[key] === value) return key
  }
  return undefined
}

export type MediaSearchParams = {
  readonly q?: string | string[] | undefined
  readonly uso?: string | string[] | undefined
  readonly orden?: string | string[] | undefined
  readonly imagen?: string | string[] | undefined
}

const single = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value

export const parseMediaSearchParams = (
  params: MediaSearchParams,
): MediaQuery & { readonly selectedId: string | undefined } => ({
  search: single(params.q)?.slice(0, 100) ?? DEFAULT_MEDIA_QUERY.search,
  usage: findKey(USAGE_PARAM, single(params.uso)) ?? DEFAULT_MEDIA_QUERY.usage,
  sort: findKey(SORT_PARAM, single(params.orden)) ?? DEFAULT_MEDIA_QUERY.sort,
  selectedId: single(params.imagen),
})

/** Builds the library address, leaving out values that match the defaults. */
export const buildMediaHref = (
  query: MediaQuery,
  selectedId?: string,
): Route => {
  const params = new URLSearchParams()
  if (query.search !== '') params.set('q', query.search)
  if (query.usage !== 'all') params.set('uso', USAGE_PARAM[query.usage])
  if (query.sort !== 'recent') params.set('orden', SORT_PARAM[query.sort])
  if (selectedId) params.set('imagen', selectedId)
  const search = params.toString()
  return search === '' ? '/admin/biblioteca' : `/admin/biblioteca?${search}`
}
