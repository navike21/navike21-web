import type { Project, ProjectContent } from './project'

export interface ProjectRepository {
  list(): Promise<readonly Project[]>
  findById(id: string): Promise<Project | null>
  isSlugTaken(slug: string, exceptId: string): Promise<boolean>
  create(content: ProjectContent): Promise<Project>
  saveContent(id: string, content: ProjectContent): Promise<void>
  publish(
    id: string,
    snapshot: ProjectContent,
    publishedAt: Date,
  ): Promise<void>
  unpublish(id: string): Promise<void>
  setFeatured(id: string, featured: boolean): Promise<void>
  reorder(ids: readonly string[]): Promise<void>
  delete(id: string): Promise<void>
}

export type ImageReference = {
  readonly mediaId: string
  readonly label: string
  readonly href: string
}

/** Implemented with the media module: which images exist and where they are used. */
export interface ProjectMedia {
  findExisting(ids: readonly string[]): Promise<ReadonlySet<string>>
  syncReferences(
    projectId: string,
    references: readonly ImageReference[],
  ): Promise<void>
}

/** An image as the public pages need it. */
export type ProjectImage = {
  readonly id: string
  readonly url: string
  readonly altText: string
  readonly width: number
  readonly height: number
}

export interface ProjectImages {
  findByIds(ids: readonly string[]): Promise<readonly ProjectImage[]>
}
