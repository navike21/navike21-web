import { err, ok, type Result } from '@shared/domain'

import type { MissingField, ProjectError } from './projectErrors'

export const PROJECT_CATEGORIES = ['web', 'apps', 'brand', 'marketing'] as const
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number]

export const SECTION_KINDS = [
  'challenge',
  'solution',
  'results',
  'quote',
] as const
export type SectionKind = (typeof SECTION_KINDS)[number]

export const PROJECT_LIMITS = {
  title: 80,
  client: 120,
  workType: 80,
  summary: 280,
  sectionTitle: 120,
  sectionBody: 1200,
  results: 4,
  resultValue: 24,
  resultLabel: 80,
  sections: 12,
  gallery: 24,
  seoTitle: 70,
  seoDescription: 160,
  slug: 80,
} as const

export const FIRST_YEAR = 2000

type SectionBase = { readonly id: string }

export type ChallengeSection = SectionBase & {
  readonly kind: 'challenge'
  readonly title: string
  readonly body: string
}

export type SolutionSection = SectionBase & {
  readonly kind: 'solution'
  readonly title: string
  readonly body: string
  readonly mediaId: string | null
}

export type ResultItem = { readonly value: string; readonly label: string }

export type ResultsSection = SectionBase & {
  readonly kind: 'results'
  readonly title: string
  readonly note: string
  readonly items: readonly ResultItem[]
}

export type QuoteSection = SectionBase & {
  readonly kind: 'quote'
  readonly quote: string
  readonly author: string
  readonly role: string
}

export type ProjectSection =
  | ChallengeSection
  | SolutionSection
  | ResultsSection
  | QuoteSection

/** Everything an editor writes; published as one snapshot. */
export type ProjectContent = {
  readonly title: string
  readonly slug: string
  readonly client: string
  readonly category: ProjectCategory
  readonly workType: string
  readonly yearFrom: number
  readonly yearTo: number | null
  readonly summary: string
  readonly siteUrl: string | null
  readonly coverMediaId: string | null
  /** The client's logo, drawn sharp over the cover. */
  readonly logoMediaId: string | null
  readonly sections: readonly ProjectSection[]
  readonly galleryMediaIds: readonly string[]
  readonly seoTitle: string
  readonly seoDescription: string
}

export type ProjectStatus = 'draft' | 'published'

export type Project = ProjectContent & {
  readonly id: string
  readonly featured: boolean
  readonly position: number
  readonly published: ProjectContent | null
  readonly publishedAt: Date | null
  readonly createdAt: Date
  readonly updatedAt: Date
}

export const projectStatus = (project: Project): ProjectStatus =>
  project.published ? 'published' : 'draft'

/** Postgres jsonb reorders keys, so compare with sorted keys. */
const canonical = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .toSorted(([left], [right]) => left.localeCompare(right))
    return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`).join(',')}}`
  }
  return JSON.stringify(value)
}

export const contentOf = (project: Project): ProjectContent => ({
  title: project.title,
  slug: project.slug,
  client: project.client,
  category: project.category,
  workType: project.workType,
  yearFrom: project.yearFrom,
  yearTo: project.yearTo,
  summary: project.summary,
  siteUrl: project.siteUrl,
  coverMediaId: project.coverMediaId,
  logoMediaId: project.logoMediaId,
  sections: project.sections,
  galleryMediaIds: project.galleryMediaIds,
  seoTitle: project.seoTitle,
  seoDescription: project.seoDescription,
})

export const hasUnpublishedChanges = (project: Project): boolean =>
  project.published !== null &&
  canonical(project.published) !== canonical(contentOf(project))

/** Drops leading and trailing dashes without a backtracking regex. */
const trimDashes = (value: string): string => {
  let start = 0
  let end = value.length
  while (start < end && value[start] === '-') start += 1
  while (end > start && value[end - 1] === '-') end -= 1
  return value.slice(start, end)
}

export const slugify = (value: string): string =>
  trimDashes(
    trimDashes(
      value
        .normalize('NFD')
        .replaceAll(/\p{Diacritic}/gu, '')
        .toLowerCase()
        .replaceAll(/[^a-z0-9]+/g, '-'),
    ).slice(0, PROJECT_LIMITS.slug),
  )

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const projectPath = (slug: string): string => `/proyectos/${slug}`

/** What the public site shows: the published snapshot, never the draft. */
export type PublishedProject = {
  readonly id: string
  readonly featured: boolean
  readonly publishedAt: Date | null
  readonly content: ProjectContent
}

export const publishedOf = (project: Project): PublishedProject | null =>
  project.published
    ? {
        id: project.id,
        featured: project.featured,
        publishedAt: project.publishedAt,
        content: project.published,
      }
    : null

export const formatYears = (content: ProjectContent): string =>
  content.yearTo && content.yearTo !== content.yearFrom
    ? `${content.yearFrom}–${content.yearTo}`
    : String(content.yearFrom)

/** Media ids the content shows, each with where it appears. */
export const mediaUsesOf = (
  content: ProjectContent,
): readonly { readonly mediaId: string; readonly place: string }[] => [
  ...(content.coverMediaId
    ? [{ mediaId: content.coverMediaId, place: 'portada' }]
    : []),
  ...(content.logoMediaId
    ? [{ mediaId: content.logoMediaId, place: 'logo' }]
    : []),
  ...content.sections.flatMap((section) =>
    section.kind === 'solution' && section.mediaId
      ? [{ mediaId: section.mediaId, place: 'sección' }]
      : [],
  ),
  ...content.galleryMediaIds.map((mediaId) => ({ mediaId, place: 'galería' })),
]

/** The card image: the cover, or the first gallery photo. */
export const cardMediaIdOf = (content: ProjectContent): string | null =>
  content.coverMediaId ?? content.galleryMediaIds[0] ?? null

export const checkPublishable = (
  content: ProjectContent,
): Result<void, ProjectError> => {
  const checks: readonly (MissingField | null)[] = [
    content.title.trim() === '' ? 'title' : null,
    content.summary.trim() === '' ? 'summary' : null,
    cardMediaIdOf(content) === null ? 'cover' : null,
  ]
  const missing = checks.filter((field) => field !== null)
  return missing.length === 0
    ? ok(undefined)
    : err({ code: 'INCOMPLETE', missing })
}
