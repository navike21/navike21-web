'use client'

import { inputClassName, SearchIcon, Select } from '@shared/ui'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { PROJECT_CATEGORIES } from '../domain/project'
import { CATEGORY_LABELS } from './projectLabels'
import { buildProjectsHref, type ProjectFilters } from './projectSearchParams'

const SEARCH_DELAY_MS = 300

const CATEGORY_OPTIONS = [
  { value: '', label: 'Todas las categorías' },
  ...PROJECT_CATEGORIES.map((category) => ({
    value: category,
    label: CATEGORY_LABELS[category],
  })),
]

export const ProjectsFiltersBar = ({
  filters,
}: {
  readonly filters: ProjectFilters
}) => {
  const router = useRouter()
  const [search, setSearch] = useState(filters.search)

  useEffect(() => {
    if (search === filters.search) return undefined
    const timer = setTimeout(() => {
      router.replace(buildProjectsHref({ ...filters, search }))
    }, SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [search, filters, router])

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor="project-category" className="sr-only">
        Categoría
      </label>
      <Select
        id="project-category"
        options={CATEGORY_OPTIONS}
        value={filters.category ?? ''}
        onChange={(value) => {
          const category = PROJECT_CATEGORIES.find((key) => key === value)
          router.replace(
            buildProjectsHref({
              ...filters,
              search,
              category: category ?? null,
            }),
          )
        }}
        className="w-60"
      />
      <div className="relative min-w-72">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-content-tertiary" />
        <label htmlFor="project-search" className="sr-only">
          Buscar proyecto o cliente
        </label>
        <input
          id="project-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar proyecto o cliente"
          className={`${inputClassName} pl-11`}
        />
      </div>
    </div>
  )
}
