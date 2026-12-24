import {
  cardMediaIdOf,
  checkPublishable,
  formatYears,
  hasUnpublishedChanges,
  mediaUsesOf,
  projectStatus,
  slugify,
  type Project,
  type ProjectContent,
} from './project'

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
  sections: [
    {
      id: 's1',
      kind: 'solution',
      title: 'La solución',
      body: 'Un catálogo claro.',
      mediaId: 'section-1',
    },
    { id: 's2', kind: 'challenge', title: 'El reto', body: 'Pedidos.' },
  ],
  galleryMediaIds: ['gallery-1', 'gallery-2'],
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

describe('project domain', () => {
  it('turns a title into a web address', () => {
    // Arrange
    const title = '  Café & Diseño: Año 2026! '

    // Act
    const slug = slugify(title)

    // Assert
    expect(slug).toBe('cafe-diseno-ano-2026')
  })

  it('keeps the web address short and without dashes at the ends', () => {
    // Arrange
    const title = `--${'a'.repeat(79)} b--`

    // Act
    const slug = slugify(title)

    // Assert
    expect(slug).toBe('a'.repeat(79))
    expect(slugify('---')).toBe('')
  })

  it('reads a project with no snapshot as a draft', () => {
    // Arrange
    const project = buildProject()

    // Act
    const status = projectStatus(project)

    // Assert
    expect(status).toBe('draft')
    expect(hasUnpublishedChanges(project)).toBe(false)
  })

  it('ignores key order when comparing with the published snapshot', () => {
    // Arrange
    const { seoDescription, seoTitle, ...rest } = CONTENT
    const reordered: ProjectContent = { seoDescription, seoTitle, ...rest }
    const project = buildProject({ published: reordered })

    // Act
    const changed = hasUnpublishedChanges(project)

    // Assert
    expect(projectStatus(project)).toBe('published')
    expect(changed).toBe(false)
  })

  it('notices edits made after publishing', () => {
    // Arrange
    const project = buildProject({
      published: CONTENT,
      summary: 'Un resumen nuevo.',
    })

    // Act
    const changed = hasUnpublishedChanges(project)

    // Assert
    expect(changed).toBe(true)
  })

  it('lists every image the content shows, with its place', () => {
    // Arrange
    const content = CONTENT

    // Act
    const uses = mediaUsesOf(content)

    // Assert
    expect(uses).toEqual([
      { mediaId: 'cover-1', place: 'portada' },
      { mediaId: 'section-1', place: 'sección' },
      { mediaId: 'gallery-1', place: 'galería' },
      { mediaId: 'gallery-2', place: 'galería' },
    ])
  })

  it('uses the first gallery photo when there is no cover', () => {
    // Arrange
    const content = { ...CONTENT, coverMediaId: null }

    // Act
    const card = cardMediaIdOf(content)

    // Assert
    expect(card).toBe('gallery-1')
  })

  it('shows a range only when the years differ', () => {
    // Arrange
    const single = { ...CONTENT, yearTo: 2024 }
    const range = { ...CONTENT, yearTo: 2026 }

    // Act
    const labels = [formatYears(single), formatYears(range)]

    // Assert
    expect(labels).toEqual(['2024', '2024–2026'])
  })

  it('names what is missing before publishing', () => {
    // Arrange
    const content = {
      ...CONTENT,
      title: ' ',
      summary: '',
      coverMediaId: null,
      galleryMediaIds: [],
    }

    // Act
    const result = checkPublishable(content)

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: 'INCOMPLETE', missing: ['title', 'summary', 'cover'] },
    })
  })

  it('accepts complete content for publishing', () => {
    // Arrange
    const content = CONTENT

    // Act
    const result = checkPublishable(content)

    // Assert
    expect(result.ok).toBe(true)
  })
})
