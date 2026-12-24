import { render, screen, within } from '@testing-library/react'

import type { Project, ProjectContent } from '../../domain/project'
import type { ProjectImage } from '../../domain/projectPorts'
import { HomeProjectsSection, loadHomeProjects } from './HomeProjectsSection'
import { publicCaseMetadata, PublicCaseScreen } from './PublicCaseScreen'
import { PublicProjectsScreen } from './PublicProjectsScreen'

const CONTENT: ProjectContent = {
  title: 'Tentaciones Gourmet',
  slug: 'tentaciones-gourmet',
  client: 'Tentaciones Gourmet',
  category: 'web',
  workType: 'E-commerce y landing',
  yearFrom: 2021,
  yearTo: 2025,
  summary: 'Tienda en línea para pedidos de temporada.',
  siteUrl: 'https://tentaciones.pe',
  coverMediaId: 'cover-1',
  logoMediaId: null,
  sections: [
    {
      id: 's1',
      kind: 'challenge',
      title: 'Vender sin llamadas.',
      body: 'Antes todo era por teléfono.',
    },
    {
      id: 's2',
      kind: 'solution',
      title: '',
      body: 'Una tienda simple.',
      mediaId: 'solution-1',
    },
    {
      id: 's3',
      kind: 'results',
      title: 'Más pedidos en línea',
      note: 'Cifras confirmadas por el cliente.',
      items: [{ value: '+40%', label: 'pedidos en línea' }],
    },
    {
      id: 's4',
      kind: 'quote',
      quote: 'Nos cambió la temporada.',
      author: 'Ana',
      role: 'Gerenta',
    },
  ],
  galleryMediaIds: ['gallery-1', 'missing'],
  seoTitle: '',
  seoDescription: 'Caso de Tentaciones Gourmet.',
}

const project = (overrides: Partial<Project> = {}): Project => ({
  ...CONTENT,
  id: 'project-1',
  featured: false,
  position: 1,
  published: CONTENT,
  publishedAt: new Date('2026-12-01T00:00:00Z'),
  createdAt: new Date('2026-12-01T00:00:00Z'),
  updatedAt: new Date('2026-12-01T00:00:00Z'),
  ...overrides,
})

const image = (id: string): ProjectImage => ({
  id,
  url: `https://s.public.blob.vercel-storage.com/${id}.webp`,
  altText: `Foto ${id}`,
  width: 1600,
  height: 1000,
})

const mocks = vi.hoisted(() => ({
  list: vi.fn<() => Promise<readonly Project[]>>(),
  findByIds:
    vi.fn<(ids: readonly string[]) => Promise<readonly ProjectImage[]>>(),
  notFound: vi.fn<() => never>(() => {
    throw new Error('NOT_FOUND')
  }),
}))

vi.mock('next/server', () => ({ connection: async () => undefined }))
vi.mock('next/navigation', () => ({ notFound: mocks.notFound }))
vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <span data-alt={alt} data-src={src} />
  ),
}))
vi.mock('../../composition', () => ({
  getPublicProjectDeps: () => ({
    projects: { list: mocks.list },
    images: { findByIds: mocks.findByIds },
  }),
}))

const second: ProjectContent = {
  ...CONTENT,
  title: 'Andina Café',
  slug: 'andina-cafe',
  category: 'brand',
  workType: '',
  yearTo: null,
  coverMediaId: null,
  galleryMediaIds: ['gallery-1'],
  sections: [],
  siteUrl: null,
  client: '',
}

describe('public projects list', () => {
  beforeEach(() => {
    mocks.list.mockResolvedValue([
      project({ id: 'project-1', featured: true }),
      project({ id: 'project-2', ...second, published: second }),
      project({ id: 'draft', published: null }),
    ])
    mocks.findByIds.mockImplementation(async (ids) => ids.map(image))
  })

  it('shows published projects with the featured one first', async () => {
    // Arrange
    const searchParams = {}

    // Act
    render(await PublicProjectsScreen({ searchParams }))

    // Assert
    const links = screen.getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/proyectos',
      '/proyectos?categoria=web',
      '/proyectos?categoria=apps',
      '/proyectos?categoria=marca',
      '/proyectos?categoria=marketing',
      '/proyectos/tentaciones-gourmet',
      '/proyectos/andina-cafe',
      '#conversemos',
    ])
    expect(
      screen.getByText('E-commerce y landing · 2021–2025'),
    ).toBeInTheDocument()
    expect(screen.getByText('2021')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Todos' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('filters by category and says when one has no projects', async () => {
    // Arrange
    const searchParams = { categoria: 'marketing' }

    // Act
    render(await PublicProjectsScreen({ searchParams }))

    // Assert
    expect(screen.queryByText('Tentaciones Gourmet')).not.toBeInTheDocument()
    expect(
      screen.getByText('Todavía no publicamos proyectos en esta categoría.'),
    ).toBeInTheDocument()
  })

  it('says projects are coming when none are published', async () => {
    // Arrange
    mocks.list.mockResolvedValue([])

    // Act
    render(await PublicProjectsScreen({ searchParams: {} }))

    // Assert
    expect(
      screen.getByText('Muy pronto vas a encontrar aquí nuestros proyectos.'),
    ).toBeInTheDocument()
  })
})

describe('public case', () => {
  beforeEach(() => {
    mocks.list.mockResolvedValue([
      project({ id: 'project-1' }),
      project({ id: 'project-2', ...second, published: second }),
    ])
    mocks.findByIds.mockImplementation(async (ids) =>
      ids.filter((id) => id !== 'missing').map(image),
    )
  })

  it('shows the live case with its facts, sections and the next case', async () => {
    // Arrange
    const slug = 'tentaciones-gourmet'

    // Act
    render(await PublicCaseScreen({ slug }))

    // Assert
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Tentaciones Gourmet',
    )
    expect(screen.getByText(/Proyecto 01/)).toHaveTextContent(
      'Proyecto 01 · E-commerce y landing · 2021–2025',
    )
    const facts = screen.getByRole('region', { name: 'Datos del proyecto' })
    expect(within(facts).getByText('2021 a 2025')).toBeInTheDocument()
    expect(
      within(facts).getByRole('link', { name: /Ver sitio/ }),
    ).toHaveAttribute('href', 'https://tentaciones.pe')
    expect(
      screen.getByRole('heading', { name: 'Vender sin llamadas.' }),
    ).toBeInTheDocument()
    expect(screen.getByText('resolvimos.')).toBeInTheDocument()
    expect(screen.getByText('+40%')).toBeInTheDocument()
    expect(screen.getByText('“Nos cambió la temporada.”')).toBeInTheDocument()
    const gallery = screen.getByRole('region', { name: 'Galería' })
    expect(gallery.querySelectorAll('[data-src]')).toHaveLength(1)
    expect(
      screen.getByRole('link', { name: /Siguiente caso/ }),
    ).toHaveAttribute('href', '/proyectos/andina-cafe')
  })

  it('leaves out empty facts and wraps around to the first case', async () => {
    // Arrange
    const slug = 'andina-cafe'

    // Act
    render(await PublicCaseScreen({ slug }))

    // Assert
    expect(screen.queryByText('Cliente')).not.toBeInTheDocument()
    expect(screen.getByText('Proyecto 02 · 2021')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Siguiente caso/ }),
    ).toHaveAttribute('href', '/proyectos/tentaciones-gourmet')
  })

  it('answers not found for a draft or unknown address', async () => {
    // Arrange
    const slug = 'no-existe'

    // Act
    const rendering = PublicCaseScreen({ slug })

    // Assert
    await expect(rendering).rejects.toThrow('NOT_FOUND')
  })

  it('builds the page title and share image from the SEO fields', async () => {
    // Arrange
    const slug = 'tentaciones-gourmet'

    // Act
    const metadata = await publicCaseMetadata(slug)
    const missing = await publicCaseMetadata('no-existe')

    // Assert
    expect(metadata).toMatchObject({
      title: 'Tentaciones Gourmet',
      description: 'Caso de Tentaciones Gourmet.',
      alternates: { canonical: '/proyectos/tentaciones-gourmet' },
      openGraph: {
        images: [{ url: image('cover-1').url, alt: 'Foto cover-1' }],
      },
    })
    expect(missing).toEqual({ title: 'Proyecto no encontrado' })
  })
})

describe('Inicio · Proyectos', () => {
  it('puts the featured projects first, each with its photo', async () => {
    // Arrange
    mocks.list.mockResolvedValue([
      project({ id: 'project-2', ...second, published: second }),
      project({ id: 'project-1', featured: true }),
    ])
    mocks.findByIds.mockImplementation(async (ids) => ids.map(image))

    // Act
    const cards = await loadHomeProjects()
    render(
      <HomeProjectsSection
        number="05"
        title="Proyectos reales, contados sin adornos."
        cards={cards}
      />,
    )

    // Assert
    expect(screen.getByText('05 — Proyectos')).toBeInTheDocument()
    expect(screen.getByText('reales')).toHaveClass('text-gradient-luminous')
    const slides = within(screen.getByRole('list', { name: 'Proyectos' }))
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
    expect(slides).toEqual([
      '/proyectos/tentaciones-gourmet',
      '/proyectos/andina-cafe',
    ])
    expect(
      screen.getByRole('link', { name: /Ver todos los proyectos/ }),
    ).toHaveAttribute('href', '/proyectos')
  })

  it('shows nothing while no project is published', () => {
    // Act
    const { container } = render(
      <HomeProjectsSection number="05" title="Proyectos" cards={[]} />,
    )

    // Assert
    expect(container).toBeEmptyDOMElement()
  })
})
