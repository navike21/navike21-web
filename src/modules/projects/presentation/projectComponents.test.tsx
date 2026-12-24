import { clearToasts, Toaster, type FormState } from '@shared/ui'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'

import { chooseOption } from '../../../test/chooseOption'
import type { ProjectSection } from '../domain/project'
import { ProjectEditor, type EditorProject } from './ProjectEditor'
import { ProjectsTable, type ProjectRow } from './ProjectsTable'
import { SectionsEditor } from './SectionsEditor'

const mocks = vi.hoisted(() => ({
  router: { refresh: vi.fn<() => void>() },
  reorderProjectsAction: vi.fn<(ids: readonly string[]) => Promise<FormState>>(
    async () => ({ status: 'success', message: 'Orden guardado.' }),
  ),
  saveProjectAction: vi.fn<
    (previous: FormState, data: FormData) => Promise<FormState>
  >(async () => ({ status: 'success', message: 'Borrador guardado.' })),
  idle: vi.fn<() => Promise<FormState>>(async () => ({ status: 'idle' })),
  setFeaturedAction: vi.fn<(data: FormData) => Promise<void>>(),
}))

vi.mock('next/navigation', () => ({ useRouter: () => mocks.router }))
vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <span data-alt={alt} data-src={src} />
  ),
}))
vi.mock('@modules/media/client', () => ({ MediaPicker: () => null }))
vi.mock('./projectActions', () => ({
  reorderProjectsAction: mocks.reorderProjectsAction,
  saveProjectAction: mocks.saveProjectAction,
  setFeaturedAction: mocks.setFeaturedAction,
  unpublishProjectAction: mocks.idle,
  deleteProjectAction: mocks.idle,
}))

const row = (id: string, title: string): ProjectRow => ({
  id,
  title,
  subtitle: 'Cliente · 2026',
  category: 'web',
  isPublished: true,
  hasUnpublishedChanges: false,
  featured: false,
  updatedLabel: 'Hoy',
  image: null,
})

describe('projects table', () => {
  it('saves the new order when a project moves down', async () => {
    // Arrange
    const user = userEvent.setup()
    render(
      <ProjectsTable
        rows={[row('p1', 'Tentaciones'), row('p2', 'Andina')]}
        canReorder
      />,
    )

    // Act
    await user.click(screen.getByRole('button', { name: 'Bajar Tentaciones' }))

    // Assert
    await waitFor(() =>
      expect(mocks.reorderProjectsAction).toHaveBeenCalledWith(['p2', 'p1']),
    )
    const links = screen.getAllByRole('link')
    expect(links[0]).toHaveAttribute('href', '/admin/proyectos/p2')
  })

  it('hides the order controls on a filtered list', () => {
    // Arrange
    const rows = [row('p1', 'Tentaciones')]

    // Act
    render(<ProjectsTable rows={rows} canReorder={false} />)

    // Assert
    expect(
      screen.queryByRole('button', { name: 'Bajar Tentaciones' }),
    ).not.toBeInTheDocument()
  })

  it('only lets published projects be featured', () => {
    // Arrange
    const draft = { ...row('p1', 'Tentaciones'), isPublished: false }

    // Act
    render(<ProjectsTable rows={[draft]} canReorder />)

    // Assert
    expect(
      screen.getByRole('button', { name: 'Destacar Tentaciones en Inicio' }),
    ).toBeDisabled()
  })
})

const Sections = ({ initial }: { initial: readonly ProjectSection[] }) => {
  const [sections, setSections] = useState(initial)
  return (
    <SectionsEditor
      sections={sections}
      onChange={setSections}
      errors={{}}
      choices={new Map()}
      onPickImage={() => undefined}
    />
  )
}

describe('sections editor', () => {
  it('adds a section and opens it for editing', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Sections initial={[]} />)

    // Act
    await user.click(screen.getByRole('button', { name: 'Cita' }))
    await user.type(screen.getByLabelText('Quién lo dijo'), 'Ana')

    // Assert
    expect(screen.getByText('Ana')).toBeInTheDocument()
  })

  it('adds and removes figures in a results section', async () => {
    // Arrange
    const user = userEvent.setup()
    render(
      <Sections
        initial={[
          {
            id: 'r1',
            kind: 'results',
            title: 'Cifras',
            note: '',
            items: [{ value: '+38 %', label: 'de pedidos' }],
          },
        ]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Editar sección' }))

    // Act
    await user.click(screen.getByRole('button', { name: 'Agregar cifra' }))
    await user.click(screen.getByRole('button', { name: 'Quitar cifra 1' }))

    // Assert
    expect(screen.getAllByLabelText('Cifra')).toHaveLength(1)
    expect(screen.queryByText('+38 % de pedidos')).not.toBeInTheDocument()
  })
})

const PROJECT: EditorProject = {
  id: 'p1',
  content: {
    title: 'Proyecto sin título',
    slug: 'proyecto-sin-titulo',
    client: '',
    category: 'web',
    workType: '',
    yearFrom: 2026,
    yearTo: null,
    summary: '',
    siteUrl: null,
    coverMediaId: null,
    logoMediaId: null,
    sections: [],
    galleryMediaIds: [],
    seoTitle: '',
    seoDescription: '',
  },
  isPublished: false,
  hasUnpublishedChanges: false,
  featured: false,
  position: 1,
  total: 1,
  publishedLabel: null,
  updatedLabel: 'hoy',
  publicUrl: 'https://navike21.com/proyectos/proyecto-sin-titulo',
}

describe('project editor', () => {
  afterEach(() => clearToasts())

  it('updates the address from the title and saves the draft', async () => {
    // Arrange
    const user = userEvent.setup()
    render(
      <>
        <ProjectEditor project={PROJECT} choices={[]} years={[2026]} />
        <Toaster />
      </>,
    )
    const title = screen.getByLabelText('Título')

    // Act
    await user.clear(title)
    await user.type(title, 'Tentaciones Gourmet')
    await user.click(screen.getByRole('button', { name: 'Guardar borrador' }))

    // Assert
    expect(
      screen.getByText('/proyectos/tentaciones-gourmet'),
    ).toBeInTheDocument()
    await waitFor(() => expect(mocks.saveProjectAction).toHaveBeenCalled())
    const data = mocks.saveProjectAction.mock.calls[0]?.[1]
    expect(data?.get('intent')).toBe('draft')
    const content = data?.get('content')
    expect(typeof content === 'string' ? content : '').toContain(
      '"slug":"tentaciones-gourmet"',
    )
    expect(await screen.findByText('Borrador guardado.')).toBeInTheDocument()
  })

  it('keeps the save message and the address after publishing', async () => {
    // Arrange
    const user = userEvent.setup()
    mocks.saveProjectAction.mockResolvedValueOnce({
      status: 'success',
      message: 'Cambios publicados.',
    })
    const { rerender } = render(
      <>
        <ProjectEditor project={PROJECT} choices={[]} years={[2026]} />
        <Toaster />
      </>,
    )
    const title = screen.getByLabelText('Título')
    await user.clear(title)
    await user.type(title, 'Tentaciones')
    await user.click(screen.getByRole('button', { name: 'Publicar' }))
    await screen.findByText('Cambios publicados.')

    // Act
    rerender(
      <>
        <ProjectEditor
          project={{ ...PROJECT, isPublished: true }}
          choices={[]}
          years={[2026]}
        />
        <Toaster />
      </>,
    )
    await user.type(screen.getByLabelText('Título'), ' Gourmet')

    // Assert
    expect(screen.getByText('Cambios publicados.')).toBeInTheDocument()
    expect(screen.getByLabelText('Dirección web')).toHaveValue('tentaciones')
  })

  it('keeps the address of a published project', () => {
    // Arrange
    const published = { ...PROJECT, isPublished: true }

    // Act
    render(<ProjectEditor project={published} choices={[]} years={[2026]} />)

    // Assert
    expect(screen.getByLabelText('Dirección web')).toBeDisabled()
    expect(
      screen.getByRole('link', { name: 'Ver en navike21.com' }),
    ).toHaveAttribute('href', published.publicUrl)
  })
})

const choice = (id: string) => ({
  id,
  url: `https://s.public.blob.vercel-storage.com/${id}.webp`,
  filename: `${id}.webp`,
  altText: '',
  width: 1600,
  height: 1000,
})

const FULL: EditorProject = {
  ...PROJECT,
  isPublished: true,
  content: {
    ...PROJECT.content,
    title: 'Tentaciones',
    summary: 'Tienda.',
    coverMediaId: 'cover',
    galleryMediaIds: ['g1', 'g2'],
    sections: [
      { id: 's1', kind: 'challenge', title: 'Reto uno', body: 'Texto' },
      {
        id: 's2',
        kind: 'solution',
        title: 'Solución',
        body: '',
        mediaId: 'g1',
      },
    ],
  },
}

const savedContent = (): string => {
  const data = mocks.saveProjectAction.mock.lastCall?.[1]
  const content = data?.get('content')
  return typeof content === 'string' ? content : ''
}

describe('project editor cards', () => {
  it('edits every general field and the SEO before saving', async () => {
    // Arrange
    const user = userEvent.setup()
    render(
      <ProjectEditor
        project={FULL}
        choices={['cover', 'g1', 'g2'].map(choice)}
        years={[2027, 2026, 2025]}
      />,
    )

    // Act
    await user.type(screen.getByLabelText('Cliente'), 'Tentaciones SAC')
    await chooseOption(user, 'Categoría', 'Marca')
    await chooseOption(user, 'Desde', '2025')
    await chooseOption(user, 'Hasta', '2027')
    await user.type(screen.getByLabelText('Tipo de trabajo'), 'Tienda')
    await user.type(
      screen.getByLabelText('Sitio del cliente (opcional)'),
      'https://tentaciones.pe',
    )
    await user.type(screen.getByLabelText('Título para buscadores'), 'SEO')
    await user.type(
      screen.getByLabelText('Descripción para buscadores'),
      'Descripción',
    )
    await user.click(screen.getByRole('button', { name: 'Publicar cambios' }))

    // Assert
    await waitFor(() => expect(mocks.saveProjectAction).toHaveBeenCalled())
    expect(JSON.parse(savedContent())).toMatchObject({
      client: 'Tentaciones SAC',
      category: 'brand',
      yearFrom: 2025,
      yearTo: 2027,
      workType: 'Tienda',
      siteUrl: 'https://tentaciones.pe',
      seoTitle: 'SEO',
      seoDescription: 'Descripción',
    })
  })

  it('orders and removes gallery photos and the cover', async () => {
    // Arrange
    const user = userEvent.setup()
    render(
      <ProjectEditor
        project={FULL}
        choices={['cover', 'g1', 'g2'].map(choice)}
        years={[2026]}
      />,
    )

    // Act
    await user.click(
      screen.getAllByRole('button', { name: 'Mover después' })[0]!,
    )
    await user.click(
      screen.getAllByRole('button', { name: 'Quitar de la galería' })[0]!,
    )
    await user.click(screen.getAllByRole('button', { name: 'Quitar' })[0]!)
    await user.click(screen.getByRole('button', { name: 'Guardar borrador' }))

    // Assert
    await waitFor(() => expect(mocks.saveProjectAction).toHaveBeenCalled())
    expect(JSON.parse(savedContent())).toMatchObject({
      galleryMediaIds: ['g1'],
      coverMediaId: null,
    })
    expect(
      screen.getByRole('button', { name: 'Elegir portada' }),
    ).toBeInTheDocument()
  })

  it('moves, edits and removes case sections', async () => {
    // Arrange
    const user = userEvent.setup()
    render(
      <ProjectEditor
        project={FULL}
        choices={['cover', 'g1', 'g2'].map(choice)}
        years={[2026]}
      />,
    )

    // Act
    await user.click(
      screen.getAllByRole('button', { name: 'Bajar sección' })[0]!,
    )
    await user.click(
      screen.getAllByRole('button', { name: 'Editar sección' })[0]!,
    )
    // The section's own button comes before the cover's in the page.
    await user.click(screen.getAllByRole('button', { name: 'Quitar' })[0]!)
    await user.click(
      screen.getAllByRole('button', { name: 'Quitar sección' })[1]!,
    )
    await user.click(screen.getByRole('button', { name: 'Guardar borrador' }))

    // Assert
    await waitFor(() => expect(mocks.saveProjectAction).toHaveBeenCalled())
    const sections: unknown = JSON.parse(savedContent()).sections
    expect(sections).toEqual([
      {
        id: 's2',
        kind: 'solution',
        title: 'Solución',
        body: '',
        mediaId: null,
      },
    ])
  })

  it('asks before deleting a project', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<ProjectEditor project={FULL} choices={[]} years={[2026]} />)

    // Act
    await user.click(screen.getByRole('button', { name: 'Borrar proyecto' }))

    // Assert
    expect(
      screen.getByRole('button', { name: 'Sí, borrar' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(
      screen.queryByRole('button', { name: 'Sí, borrar' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Volver a borrador' }),
    ).toBeInTheDocument()
  })

  it('features a published project with the switch', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<ProjectEditor project={FULL} choices={[]} years={[2026]} />)
    const toggle = screen.getByRole('switch', { name: 'Destacado en Inicio' })

    // Act
    await user.click(toggle)

    // Assert
    expect(toggle).toHaveAttribute('aria-checked', String(FULL.featured))
    await waitFor(() => expect(mocks.setFeaturedAction).toHaveBeenCalled())
    const data = mocks.setFeaturedAction.mock.calls[0]?.[0]
    expect(data?.get('featured')).toBe(String(!FULL.featured))
  })
})
