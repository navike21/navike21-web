import type { User } from '@modules/auth'
import type { MediaAsset } from '@modules/media'
import { act, fireEvent, render, screen } from '@testing-library/react'

import type { ProjectSummary } from '../application/projectUseCases'
import type { ProjectContent } from '../domain/project'
import { ProjectEditorScreen } from './ProjectEditorScreen'
import { ProjectsFiltersBar } from './ProjectsFilters'
import { ProjectsScreen } from './ProjectsScreen'

const PROJECT_ID = '2a6f3d2c-1111-4c3d-9a0a-0a1b2c3d4e5f'

const CONTENT: ProjectContent = {
  title: 'Tentaciones Gourmet',
  slug: 'tentaciones-gourmet',
  client: 'Tentaciones',
  category: 'web',
  workType: 'E-commerce',
  yearFrom: 2024,
  yearTo: 2026,
  summary: 'Tienda.',
  siteUrl: null,
  coverMediaId: 'media-1',
  logoMediaId: null,
  sections: [],
  galleryMediaIds: [],
  seoTitle: '',
  seoDescription: '',
}

const summary = (overrides: Partial<ProjectSummary> = {}): ProjectSummary => ({
  ...CONTENT,
  id: PROJECT_ID,
  featured: true,
  position: 1,
  published: CONTENT,
  publishedAt: new Date('2026-12-02T00:00:00Z'),
  createdAt: new Date('2026-12-01T00:00:00Z'),
  updatedAt: new Date('2026-12-02T00:00:00Z'),
  status: 'published',
  hasUnpublishedChanges: false,
  ...overrides,
})

const ASSET: MediaAsset = {
  id: 'media-1',
  url: 'https://s.public.blob.vercel-storage.com/portada.webp',
  pathname: 'portada.webp',
  filename: 'portada.webp',
  contentType: 'image/webp',
  sizeBytes: 1000,
  width: 1600,
  height: 1000,
  altText: 'Portada',
  uploadedBy: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
  updatedAt: new Date('2026-12-01T00:00:00Z'),
}

const mocks = vi.hoisted(() => ({
  router: {
    replace: vi.fn<(href: string) => void>(),
    refresh: vi.fn<() => void>(),
  },
  notFound: vi.fn<() => never>(() => {
    throw new Error('NOT_FOUND')
  }),
  requireUser: vi.fn<() => Promise<User>>(),
  listProjects: vi.fn<() => Promise<readonly ProjectSummary[]>>(),
  getProject: vi.fn<() => Promise<ProjectSummary | null>>(),
  findByIds: vi.fn<() => Promise<readonly MediaAsset[]>>(),
  listAll: vi.fn<() => Promise<readonly MediaAsset[]>>(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => mocks.router,
  notFound: mocks.notFound,
}))
vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <span data-alt={alt} data-src={src} />
  ),
}))
vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('@modules/media', () => ({
  getMediaCatalog: () => ({
    findByIds: mocks.findByIds,
    listAll: mocks.listAll,
  }),
}))
vi.mock('@modules/media/client', () => ({ MediaPicker: () => null }))
vi.mock('@shared/infrastructure/config', () => ({
  readAppEnv: () => ({ appUrl: 'https://navike21.com' }),
}))
vi.mock('../application/projectUseCases', () => ({
  listProjects: mocks.listProjects,
  getProject: mocks.getProject,
}))
vi.mock('../composition', () => ({ getProjectDeps: () => ({}) }))
vi.mock('./projectActions', () => ({
  createProjectAction: vi.fn<() => void>(),
  reorderProjectsAction: vi.fn<() => void>(),
  setFeaturedAction: vi.fn<() => void>(),
  saveProjectAction: vi.fn<() => void>(),
  unpublishProjectAction: vi.fn<() => void>(),
  deleteProjectAction: vi.fn<() => void>(),
}))

describe('projects screen', () => {
  beforeEach(() => {
    mocks.findByIds.mockResolvedValue([ASSET])
  })

  it('shows the counts, the cover and the reorder hint', async () => {
    // Arrange
    mocks.listProjects.mockResolvedValue([
      summary(),
      summary({
        id: 'p2',
        title: 'Andina',
        status: 'draft',
        published: null,
        featured: false,
        coverMediaId: null,
      }),
    ])

    // Act
    render(await ProjectsScreen({ searchParams: {} }))

    // Assert
    expect(screen.getByRole('link', { name: 'Todos · 2' })).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Borradores · 1' }),
    ).toHaveAttribute('href', '/admin/proyectos?estado=borradores')
    expect(screen.getAllByText('E-commerce · 2024–2026')).toHaveLength(2)
    expect(
      screen.getByText('2 proyectos · 1 destacado en Inicio'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Arrastra una fila o usa las flechas para cambiar el orden',
      ),
    ).toBeInTheDocument()
  })

  it('filters by status and search and stops reordering', async () => {
    // Arrange
    mocks.listProjects.mockResolvedValue([summary()])

    // Act
    render(
      await ProjectsScreen({
        searchParams: { estado: 'borradores', q: 'nada' },
      }),
    )

    // Assert
    expect(
      screen.getByText('Ningún proyecto coincide con la búsqueda.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Quita los filtros para cambiar el orden'),
    ).toBeInTheDocument()
  })

  it('invites to create the first project', async () => {
    // Arrange
    mocks.listProjects.mockResolvedValue([])

    // Act
    render(await ProjectsScreen({ searchParams: {} }))

    // Assert
    expect(
      screen.getByText('Todavía no hay proyectos. Crea el primero.'),
    ).toBeInTheDocument()
  })
})

describe('projects filters', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('changes the category and waits before searching', () => {
    // Arrange
    vi.useFakeTimers()
    render(
      <ProjectsFiltersBar
        filters={{ status: 'all', category: null, search: '' }}
      />,
    )

    // Act
    fireEvent.click(screen.getByRole('combobox', { name: 'Categoría' }), {
      detail: 1,
    })
    fireEvent.click(screen.getByRole('option', { name: 'Apps' }))
    fireEvent.change(screen.getByLabelText('Buscar proyecto o cliente'), {
      target: { value: 'gourmet' },
    })
    act(() => {
      vi.advanceTimersByTime(300)
    })

    // Assert
    expect(mocks.router.replace).toHaveBeenCalledWith(
      '/admin/proyectos?categoria=apps',
    )
    expect(mocks.router.replace).toHaveBeenLastCalledWith(
      '/admin/proyectos?q=gourmet',
    )
  })
})

describe('project editor screen', () => {
  it('opens the editor with the public address', async () => {
    // Arrange
    mocks.getProject.mockResolvedValue(summary())
    mocks.listProjects.mockResolvedValue([summary()])
    mocks.listAll.mockResolvedValue([ASSET])

    // Act
    render(await ProjectEditorScreen({ id: PROJECT_ID }))

    // Assert
    expect(
      screen.getByRole('link', { name: 'Ver en navike21.com' }),
    ).toHaveAttribute(
      'href',
      'https://navike21.com/proyectos/tentaciones-gourmet',
    )
    expect(screen.getByText('Texto alternativo: Portada')).toBeInTheDocument()
  })

  it('shows not found for an unknown project', async () => {
    // Arrange
    mocks.getProject.mockResolvedValue(null)

    // Act
    const opening = ProjectEditorScreen({ id: 'no-es-un-id' })

    // Assert
    await expect(opening).rejects.toThrow('NOT_FOUND')
  })
})
