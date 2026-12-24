import type { Project, ProjectContent } from '../domain/project'
import type { ProjectMedia, ProjectRepository } from '../domain/projectPorts'
import {
  createDraftProject,
  deleteProject,
  getPublishedCase,
  listProjects,
  listPublishedProjects,
  reorderProjects,
  saveProject,
  setProjectFeatured,
  unpublishProject,
  type ProjectDeps,
} from './projectUseCases'

const NOW = new Date('2026-12-15T12:00:00Z')

const CONTENT: ProjectContent = {
  title: 'Tentaciones Gourmet',
  slug: 'tentaciones-gourmet',
  client: 'Tentaciones Gourmet',
  category: 'web',
  workType: 'E-commerce',
  yearFrom: 2024,
  yearTo: null,
  summary: 'Tienda en línea para pedidos de temporada.',
  siteUrl: null,
  coverMediaId: 'cover-1',
  logoMediaId: null,
  sections: [],
  galleryMediaIds: ['gallery-1'],
  seoTitle: '',
  seoDescription: '',
}

const buildProject = (overrides: Partial<Project> = {}): Project => ({
  ...CONTENT,
  id: 'project-1',
  featured: false,
  position: 1,
  published: null,
  publishedAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
  updatedAt: new Date('2026-12-01T00:00:00Z'),
  ...overrides,
})

type DepsOptions = {
  readonly stored?: readonly Project[]
  readonly takenSlugs?: readonly string[]
  readonly existingMedia?: readonly string[]
}

const createDeps = ({
  stored = [buildProject()],
  takenSlugs = [],
  existingMedia = ['cover-1', 'gallery-1'],
}: DepsOptions = {}) => {
  const projects = {
    list: vi.fn<ProjectRepository['list']>(async () => stored),
    findById: vi.fn<ProjectRepository['findById']>(
      async (id) => stored.find((project) => project.id === id) ?? null,
    ),
    isSlugTaken: vi.fn<ProjectRepository['isSlugTaken']>(async (slug) =>
      takenSlugs.includes(slug),
    ),
    create: vi.fn<ProjectRepository['create']>(async (content) =>
      buildProject({ ...content, id: 'project-2' }),
    ),
    saveContent: vi.fn<ProjectRepository['saveContent']>(async () => undefined),
    publish: vi.fn<ProjectRepository['publish']>(async () => undefined),
    unpublish: vi.fn<ProjectRepository['unpublish']>(async () => undefined),
    setFeatured: vi.fn<ProjectRepository['setFeatured']>(async () => undefined),
    reorder: vi.fn<ProjectRepository['reorder']>(async () => undefined),
    delete: vi.fn<ProjectRepository['delete']>(async () => undefined),
  } satisfies ProjectRepository
  const media = {
    findExisting: vi.fn<ProjectMedia['findExisting']>(
      async () => new Set(existingMedia),
    ),
    syncReferences: vi.fn<ProjectMedia['syncReferences']>(
      async () => undefined,
    ),
  } satisfies ProjectMedia
  const deps: ProjectDeps = { projects, media, clock: () => NOW }
  return { deps, projects, media }
}

describe('project use cases', () => {
  it('lists projects with their status', async () => {
    // Arrange
    const { deps } = createDeps({
      stored: [buildProject({ published: { ...CONTENT, summary: 'Antes.' } })],
    })

    // Act
    const [project] = await listProjects(deps)

    // Assert
    expect(project?.status).toBe('published')
    expect(project?.hasUnpublishedChanges).toBe(true)
  })

  it('creates a draft with a free web address', async () => {
    // Arrange
    const { deps, projects } = createDeps({
      takenSlugs: ['proyecto-sin-titulo', 'proyecto-sin-titulo-2'],
    })

    // Act
    await createDraftProject(deps)

    // Assert
    expect(projects.create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Proyecto sin título',
        slug: 'proyecto-sin-titulo-3',
        yearFrom: 2026,
      }),
    )
  })

  it('saves a draft and records where each image is used', async () => {
    // Arrange
    const { deps, projects, media } = createDeps()

    // Act
    const result = await saveProject(deps, {
      id: 'project-1',
      content: CONTENT,
      publish: false,
    })

    // Assert
    expect(result.ok).toBe(true)
    expect(projects.saveContent).toHaveBeenCalledWith('project-1', CONTENT)
    expect(projects.publish).not.toHaveBeenCalled()
    expect(media.syncReferences).toHaveBeenCalledWith('project-1', [
      {
        mediaId: 'cover-1',
        label: 'Tentaciones Gourmet · portada',
        href: '/admin/proyectos/project-1',
      },
      {
        mediaId: 'gallery-1',
        label: 'Tentaciones Gourmet · galería',
        href: '/admin/proyectos/project-1',
      },
    ])
  })

  it('publishes with the current time the first time', async () => {
    // Arrange
    const { deps, projects } = createDeps()

    // Act
    await saveProject(deps, {
      id: 'project-1',
      content: CONTENT,
      publish: true,
    })

    // Assert
    expect(projects.publish).toHaveBeenCalledWith('project-1', CONTENT, NOW)
  })

  it('keeps the first publication date when publishing changes', async () => {
    // Arrange
    const firstPublished = new Date('2026-12-02T00:00:00Z')
    const { deps, projects } = createDeps({
      stored: [
        buildProject({ published: CONTENT, publishedAt: firstPublished }),
      ],
    })

    // Act
    await saveProject(deps, {
      id: 'project-1',
      content: CONTENT,
      publish: true,
    })

    // Assert
    expect(projects.publish).toHaveBeenCalledWith(
      'project-1',
      CONTENT,
      firstPublished,
    )
  })

  it('refuses to move a published address', async () => {
    // Arrange
    const { deps, projects } = createDeps({
      stored: [buildProject({ published: CONTENT })],
    })

    // Act
    const result = await saveProject(deps, {
      id: 'project-1',
      content: { ...CONTENT, slug: 'otra-direccion' },
      publish: false,
    })

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'SLUG_LOCKED' } })
    expect(projects.saveContent).not.toHaveBeenCalled()
  })

  it('refuses an address another project uses', async () => {
    // Arrange
    const { deps } = createDeps({ takenSlugs: ['tentaciones-gourmet'] })

    // Act
    const result = await saveProject(deps, {
      id: 'project-1',
      content: CONTENT,
      publish: false,
    })

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'SLUG_TAKEN' } })
  })

  it('refuses images that are no longer in the library', async () => {
    // Arrange
    const { deps } = createDeps({ existingMedia: ['cover-1'] })

    // Act
    const result = await saveProject(deps, {
      id: 'project-1',
      content: CONTENT,
      publish: false,
    })

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'MEDIA_NOT_FOUND' } })
  })

  it('saves an incomplete draft but does not publish it', async () => {
    // Arrange
    const empty = { ...CONTENT, summary: '' }
    const { deps, projects } = createDeps()

    // Act
    const draft = await saveProject(deps, {
      id: 'project-1',
      content: empty,
      publish: false,
    })
    const published = await saveProject(deps, {
      id: 'project-1',
      content: empty,
      publish: true,
    })

    // Assert
    expect(draft.ok).toBe(true)
    expect(published).toEqual({
      ok: false,
      error: { code: 'INCOMPLETE', missing: ['summary'] },
    })
    expect(projects.publish).not.toHaveBeenCalled()
  })

  it('reports a project that no longer exists', async () => {
    // Arrange
    const { deps } = createDeps({ stored: [] })

    // Act
    const results = await Promise.all([
      saveProject(deps, { id: 'gone', content: CONTENT, publish: false }),
      unpublishProject(deps, 'gone'),
      setProjectFeatured(deps, { id: 'gone', featured: true }),
      deleteProject(deps, 'gone'),
    ])

    // Assert
    for (const result of results) {
      expect(result).toEqual({
        ok: false,
        error: { code: 'PROJECT_NOT_FOUND' },
      })
    }
  })

  it('moves a project back to draft and marks it as featured', async () => {
    // Arrange
    const { deps, projects, media } = createDeps()

    // Act
    await unpublishProject(deps, 'project-1')
    await setProjectFeatured(deps, { id: 'project-1', featured: true })

    // Assert
    expect(projects.unpublish).toHaveBeenCalledWith('project-1')
    expect(projects.setFeatured).toHaveBeenCalledWith('project-1', true)
    expect(media.syncReferences).toHaveBeenCalledWith(
      'project-1',
      expect.arrayContaining([expect.objectContaining({ mediaId: 'cover-1' })]),
    )
  })

  it('keeps the live images in use while a draft replaces them', async () => {
    // Arrange
    const { deps, media } = createDeps({
      stored: [buildProject({ published: CONTENT })],
      existingMedia: ['cover-2', 'gallery-1'],
    })
    const draft = { ...CONTENT, coverMediaId: 'cover-2' }

    // Act
    await saveProject(deps, { id: 'project-1', content: draft, publish: false })

    // Assert
    const references = media.syncReferences.mock.calls[0]?.[1] ?? []
    expect(references.map((reference) => reference.mediaId)).toEqual([
      'cover-2',
      'gallery-1',
      'cover-1',
    ])
  })

  it('saves a new order that names every project once', async () => {
    // Arrange
    const { deps, projects } = createDeps({
      stored: [buildProject(), buildProject({ id: 'project-2' })],
    })

    // Act
    const result = await reorderProjects(deps, ['project-2', 'project-1'])

    // Assert
    expect(result.ok).toBe(true)
    expect(projects.reorder).toHaveBeenCalledWith(['project-2', 'project-1'])
  })

  it('refuses an order that repeats or leaves out projects', async () => {
    // Arrange
    const { deps, projects } = createDeps({
      stored: [buildProject(), buildProject({ id: 'project-2' })],
    })

    // Act
    const repeated = await reorderProjects(deps, ['project-1', 'project-1'])
    const partial = await reorderProjects(deps, ['project-1'])

    // Assert
    expect(repeated).toEqual({ ok: false, error: { code: 'INVALID_ORDER' } })
    expect(partial).toEqual({ ok: false, error: { code: 'INVALID_ORDER' } })
    expect(projects.reorder).not.toHaveBeenCalled()
  })

  it('deletes a project and frees its images', async () => {
    // Arrange
    const { deps, projects, media } = createDeps()

    // Act
    const result = await deleteProject(deps, 'project-1')

    // Assert
    expect(result.ok).toBe(true)
    expect(media.syncReferences).toHaveBeenCalledWith('project-1', [])
    expect(projects.delete).toHaveBeenCalledWith('project-1')
  })
})

const live = (id: string, slug: string): Project =>
  buildProject({ id, slug, published: { ...CONTENT, slug } })

describe('published project use cases', () => {
  it('lists only published projects with their live content', async () => {
    // Arrange
    const { deps } = createDeps({
      stored: [
        buildProject({
          id: 'project-1',
          title: 'Borrador nuevo',
          published: CONTENT,
        }),
        buildProject({ id: 'project-2' }),
      ],
    })

    // Act
    const result = await listPublishedProjects(deps)

    // Assert
    expect(result).toEqual([
      {
        id: 'project-1',
        featured: false,
        publishedAt: null,
        content: CONTENT,
      },
    ])
  })

  it('finds a case by its address with its number and the next case', async () => {
    // Arrange
    const { deps } = createDeps({
      stored: [live('project-1', 'uno'), live('project-2', 'dos')],
    })

    // Act
    const second = await getPublishedCase(deps, 'dos')

    // Assert
    expect(second?.number).toBe(2)
    expect(second?.project.id).toBe('project-2')
    expect(second?.next?.id).toBe('project-1')
  })

  it('has no next case when only one project is published', async () => {
    // Arrange
    const { deps } = createDeps({ stored: [live('project-1', 'uno')] })

    // Act
    const only = await getPublishedCase(deps, 'uno')

    // Assert
    expect(only?.next).toBeNull()
  })

  it('does not find a draft or an unknown address', async () => {
    // Arrange
    const { deps } = createDeps()

    // Act
    const result = await getPublishedCase(deps, 'tentaciones-gourmet')

    // Assert
    expect(result).toBeNull()
  })
})
