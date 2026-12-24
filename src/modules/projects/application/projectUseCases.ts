import { err, ok, type Clock, type Result } from '@shared/domain'

import {
  checkPublishable,
  contentOf,
  hasUnpublishedChanges,
  mediaUsesOf,
  projectStatus,
  publishedOf,
  slugify,
  type PublishedProject,
  type Project,
  type ProjectContent,
  type ProjectStatus,
} from '../domain/project'
import type { ProjectError } from '../domain/projectErrors'
import type {
  ImageReference,
  ProjectMedia,
  ProjectRepository,
} from '../domain/projectPorts'

export type ProjectDeps = {
  readonly projects: ProjectRepository
  readonly media: ProjectMedia
  readonly clock: Clock
}

export const UNTITLED_PROJECT = 'Proyecto sin título'

const adminHref = (id: string): string => `/admin/proyectos/${id}`

export type ProjectSummary = Project & {
  readonly status: ProjectStatus
  readonly hasUnpublishedChanges: boolean
}

const summarize = (project: Project): ProjectSummary => ({
  ...project,
  status: projectStatus(project),
  hasUnpublishedChanges: hasUnpublishedChanges(project),
})

export const listProjects = async (
  deps: ProjectDeps,
): Promise<readonly ProjectSummary[]> =>
  (await deps.projects.list()).map(summarize)

export const getProject = async (
  deps: ProjectDeps,
  id: string,
): Promise<ProjectSummary | null> => {
  const project = await deps.projects.findById(id)
  return project ? summarize(project) : null
}

const uniqueSlug = async (
  deps: ProjectDeps,
  base: string,
  exceptId: string,
): Promise<string> => {
  let candidate = base
  let suffix = 2
  while (await deps.projects.isSlugTaken(candidate, exceptId)) {
    candidate = `${base}-${suffix}`
    suffix += 1
  }
  return candidate
}

export const createDraftProject = async (
  deps: ProjectDeps,
): Promise<Project> => {
  const year = deps.clock().getFullYear()
  return deps.projects.create({
    title: UNTITLED_PROJECT,
    slug: await uniqueSlug(deps, slugify(UNTITLED_PROJECT), ''),
    client: '',
    category: 'web',
    workType: '',
    yearFrom: year,
    yearTo: null,
    summary: '',
    siteUrl: null,
    coverMediaId: null,
    logoMediaId: null,
    sections: [],
    galleryMediaIds: [],
    seoTitle: '',
    seoDescription: '',
  })
}

const PLACE_LABELS: Record<string, string> = {
  portada: 'portada',
  sección: 'sección del caso',
  galería: 'galería',
}

/**
 * Records every image the draft or the live snapshot shows, so an image the
 * public site still uses cannot be deleted from the library.
 */
const syncImages = async (
  deps: ProjectDeps,
  id: string,
  versions: readonly (ProjectContent | null)[],
): Promise<void> => {
  const references = new Map<string, ImageReference>()
  for (const content of versions) {
    if (!content) continue
    for (const { mediaId, place } of mediaUsesOf(content)) {
      const key = `${mediaId}:${place}`
      if (references.has(key)) continue
      references.set(key, {
        mediaId,
        label: `${content.title} · ${PLACE_LABELS[place] ?? place}`,
        href: adminHref(id),
      })
    }
  }
  await deps.media.syncReferences(id, [...references.values()])
}

export type SaveProjectInput = {
  readonly id: string
  readonly content: ProjectContent
  readonly publish: boolean
}

const checkContent = async (
  deps: ProjectDeps,
  project: Project,
  input: SaveProjectInput,
): Promise<Result<void, ProjectError>> => {
  const content = input.content
  // A published address is shared and indexed: it cannot move.
  if (project.published && content.slug !== project.published.slug) {
    return err({ code: 'SLUG_LOCKED' })
  }
  if (await deps.projects.isSlugTaken(content.slug, project.id)) {
    return err({ code: 'SLUG_TAKEN' })
  }
  const mediaIds = [...new Set(mediaUsesOf(content).map((use) => use.mediaId))]
  const existing = await deps.media.findExisting(mediaIds)
  if (mediaIds.some((id) => !existing.has(id))) {
    return err({ code: 'MEDIA_NOT_FOUND' })
  }
  return input.publish ? checkPublishable(content) : ok(undefined)
}

export const saveProject = async (
  deps: ProjectDeps,
  input: SaveProjectInput,
): Promise<Result<ProjectSummary, ProjectError>> => {
  const project = await deps.projects.findById(input.id)
  if (!project) return err({ code: 'PROJECT_NOT_FOUND' })
  const checked = await checkContent(deps, project, input)
  if (!checked.ok) return checked

  const content = input.content
  await deps.projects.saveContent(project.id, content)
  await syncImages(deps, project.id, [
    content,
    input.publish ? null : project.published,
  ])
  if (input.publish) {
    await deps.projects.publish(
      project.id,
      content,
      project.publishedAt ?? deps.clock(),
    )
  }

  const saved = await deps.projects.findById(project.id)
  return saved ? ok(summarize(saved)) : err({ code: 'PROJECT_NOT_FOUND' })
}

export const unpublishProject = async (
  deps: ProjectDeps,
  id: string,
): Promise<Result<void, ProjectError>> => {
  const project = await deps.projects.findById(id)
  if (!project) return err({ code: 'PROJECT_NOT_FOUND' })
  await deps.projects.unpublish(project.id)
  await syncImages(deps, project.id, [contentOf(project)])
  return ok(undefined)
}

export const setProjectFeatured = async (
  deps: ProjectDeps,
  input: { readonly id: string; readonly featured: boolean },
): Promise<Result<void, ProjectError>> => {
  const project = await deps.projects.findById(input.id)
  if (!project) return err({ code: 'PROJECT_NOT_FOUND' })
  await deps.projects.setFeatured(project.id, input.featured)
  return ok(undefined)
}

/** The new order must name every project exactly once. */
export const reorderProjects = async (
  deps: ProjectDeps,
  ids: readonly string[],
): Promise<Result<void, ProjectError>> => {
  const current = await deps.projects.list()
  const known = new Set(current.map((project) => project.id))
  const isComplete =
    ids.length === known.size &&
    new Set(ids).size === ids.length &&
    ids.every((id) => known.has(id))
  if (!isComplete) return err({ code: 'INVALID_ORDER' })
  await deps.projects.reorder(ids)
  return ok(undefined)
}

export const deleteProject = async (
  deps: ProjectDeps,
  id: string,
): Promise<Result<void, ProjectError>> => {
  const project = await deps.projects.findById(id)
  if (!project) return err({ code: 'PROJECT_NOT_FOUND' })
  await deps.media.syncReferences(project.id, [])
  await deps.projects.delete(project.id)
  return ok(undefined)
}

/** Published projects in the order chosen in the admin. */
export const listPublishedProjects = async (
  deps: Pick<ProjectDeps, 'projects'>,
): Promise<readonly PublishedProject[]> =>
  (await deps.projects.list()).flatMap((project) => {
    const published = publishedOf(project)
    return published ? [published] : []
  })

export type PublishedCase = {
  readonly project: PublishedProject
  /** Place in the public list, from 1. */
  readonly number: number
  /** The case shown after this one; the first wraps around after the last. */
  readonly next: PublishedProject | null
}

export const getPublishedCase = async (
  deps: Pick<ProjectDeps, 'projects'>,
  slug: string,
): Promise<PublishedCase | null> => {
  const projects = await listPublishedProjects(deps)
  const index = projects.findIndex((item) => item.content.slug === slug)
  const project = projects[index]
  if (!project) return null
  const next = projects[(index + 1) % projects.length]
  return {
    project,
    number: index + 1,
    next: next && next.id !== project.id ? next : null,
  }
}
