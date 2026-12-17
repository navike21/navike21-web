'use client'

import { inputClassName, SearchIcon, Select } from '@shared/ui'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import {
  isMediaSort,
  isMediaUsageFilter,
  MEDIA_SORTS,
  MEDIA_USAGE_FILTERS,
  type MediaQuery,
} from '../domain/media'
import { buildMediaHref, SORT_LABELS, USAGE_LABELS } from './mediaSearchParams'

const SEARCH_DELAY_MS = 300

const USAGE_OPTIONS = MEDIA_USAGE_FILTERS.map((usage) => ({
  value: usage,
  label: USAGE_LABELS[usage],
}))

const SORT_OPTIONS = MEDIA_SORTS.map((sort) => ({
  value: sort,
  label: SORT_LABELS[sort],
}))

type MediaFiltersProps = {
  readonly query: MediaQuery
}

export const MediaFilters = ({ query }: MediaFiltersProps) => {
  const router = useRouter()
  const [search, setSearch] = useState(query.search)

  useEffect(() => {
    if (search === query.search) return undefined
    const timer = setTimeout(() => {
      router.replace(buildMediaHref({ ...query, search }))
    }, SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [search, query, router])

  const go = (next: Partial<MediaQuery>) =>
    router.replace(buildMediaHref({ ...query, search, ...next }))

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-72 flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-content-tertiary" />
        <label htmlFor="media-search" className="sr-only">
          Buscar por nombre o texto alternativo
        </label>
        <input
          id="media-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nombre o texto alternativo"
          className={`${inputClassName} pl-11`}
        />
      </div>
      <label htmlFor="media-usage" className="sr-only">
        Usada en
      </label>
      <Select
        id="media-usage"
        options={USAGE_OPTIONS}
        value={query.usage}
        onChange={(usage) => {
          if (isMediaUsageFilter(usage)) go({ usage })
        }}
        className="w-52"
      />
      <label htmlFor="media-sort" className="sr-only">
        Orden
      </label>
      <Select
        id="media-sort"
        options={SORT_OPTIONS}
        value={query.sort}
        onChange={(sort) => {
          if (isMediaSort(sort)) go({ sort })
        }}
        className="w-52"
      />
    </div>
  )
}
