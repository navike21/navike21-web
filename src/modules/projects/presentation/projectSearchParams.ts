import type { Route } from 'next'

import { PROJECT_CATEGORIES, type ProjectCategory } from '../domain/project'

export const STATUS_FILTERS = ['all', 'published', 'draft'] as const
export type StatusFilter = (typeof STATUS_FILTERS)[number]

const STATUS_PARAM: Record<StatusFilter, string> = {
  all: 'todos',
  published: 'publicados',
  draft: 'borradores',
}

const CATEGORY_PARAM: Record<ProjectCategory, string> = {
  web: 'web',
  apps: 'apps',
  brand: 'marca',
  marketing: 'marketing',
}

export type ProjectFilters = {
  readonly status: StatusFilter
  readonly category: ProjectCategory | null
  readonly search: string
}

export type ProjectSearchParams = Readonly<
  Record<string, string | string[] | undefined>
>

const single = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value

export const parseProjectSearchParams = (
  params: ProjectSearchParams,
): ProjectFilters => {
  const status = single(params['estado'])
  const category = single(params['categoria'])
  return {
    status: STATUS_FILTERS.find((key) => STATUS_PARAM[key] === status) ?? 'all',
    category:
      PROJECT_CATEGORIES.find((key) => CATEGORY_PARAM[key] === category) ??
      null,
    search: single(params['q'])?.slice(0, 100) ?? '',
  }
}

export const buildProjectsHref = (filters: ProjectFilters): Route => {
  const params = new URLSearchParams()
  if (filters.status !== 'all')
    params.set('estado', STATUS_PARAM[filters.status])
  if (filters.category)
    params.set('categoria', CATEGORY_PARAM[filters.category])
  if (filters.search !== '') params.set('q', filters.search)
  const search = params.toString()
  return search === '' ? '/admin/proyectos' : `/admin/proyectos?${search}`
}

/** Category filter of the public list: /proyectos?categoria=marca. */
export const categoryFromParam = (
  value: string | string[] | undefined,
): ProjectCategory | null =>
  PROJECT_CATEGORIES.find((key) => CATEGORY_PARAM[key] === single(value)) ??
  null

export const publicProjectsHref = (category: ProjectCategory | null): Route =>
  category ? `/proyectos?categoria=${CATEGORY_PARAM[category]}` : '/proyectos'
