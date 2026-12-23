import type { MediaAsset } from '@modules/media'
import type { FormState } from '@shared/ui'
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { Client } from '../domain/client'
import type { Testimonial } from '../domain/testimonial'
import { ClientsScreen } from './ClientsScreen'

const LOGO_ID = '1c7a2d3f-4e5b-4c6d-9e0f-1a2b3c4d5e6f'
const NOW = new Date('2026-12-23T12:00:00Z')

type FormAction = (previous: FormState, data: FormData) => Promise<FormState>

const saved = (message: string) => async (): Promise<FormState> => ({
  status: 'success',
  message,
})

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn<() => Promise<unknown>>(async () => ({})),
  listClients: vi.fn<() => Promise<readonly Client[]>>(),
  listTestimonials: vi.fn<() => Promise<readonly Testimonial[]>>(),
  listAll: vi.fn<() => Promise<readonly MediaAsset[]>>(async () => []),
  router: { refresh: vi.fn<() => void>() },
  saveClientAction: vi.fn<FormAction>(),
  deleteClientAction: vi.fn<FormAction>(),
  saveTestimonialAction: vi.fn<FormAction>(),
  deleteTestimonialAction: vi.fn<FormAction>(),
  setClientVisibleAction:
    vi.fn<(id: string, visible: boolean) => Promise<FormState>>(),
  reorderClientsAction: vi.fn<(ids: readonly string[]) => Promise<FormState>>(),
  reorderTestimonialsAction:
    vi.fn<(ids: readonly string[]) => Promise<FormState>>(),
}))

vi.mock('next/navigation', () => ({ useRouter: () => mocks.router }))
vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <span data-alt={alt} data-src={src} />
  ),
}))
vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('@modules/media', () => ({
  getMediaCatalog: () => ({ listAll: mocks.listAll }),
}))
vi.mock('@modules/media/client', () => ({
  MediaPicker: ({
    onConfirm,
    onClose,
  }: {
    onConfirm: (ids: readonly string[]) => void
    onClose: () => void
  }) => (
    <button
      type="button"
      onClick={() => {
        onConfirm([LOGO_ID])
        onClose()
      }}
    >
      Usar el logo
    </button>
  ),
}))
vi.mock('../application/clientUseCases', () => ({
  listClients: mocks.listClients,
  listTestimonials: mocks.listTestimonials,
  clientsAdminHref: (tab: string) =>
    tab === 'clients'
      ? '/admin/clientes'
      : '/admin/clientes?pestana=testimonios',
}))
vi.mock('../composition', () => ({ getClientDeps: () => ({}) }))
vi.mock('./clientActions', () => ({
  saveClientAction: mocks.saveClientAction,
  deleteClientAction: mocks.deleteClientAction,
  saveTestimonialAction: mocks.saveTestimonialAction,
  deleteTestimonialAction: mocks.deleteTestimonialAction,
  setClientVisibleAction: mocks.setClientVisibleAction,
  reorderClientsAction: mocks.reorderClientsAction,
  reorderTestimonialsAction: mocks.reorderTestimonialsAction,
}))

const client = (overrides: Partial<Client>): Client => ({
  id: 'client-1',
  position: 1,
  name: 'Tentaciones Gourmet',
  siteUrl: null,
  logoMediaId: null,
  visible: true,
  updatedAt: NOW,
  ...overrides,
})

const CLIENTS = [
  client({}),
  client({
    id: 'client-2',
    position: 2,
    name: 'Colegio La Unión',
    siteUrl: 'https://www.launion.edu.pe',
    logoMediaId: LOGO_ID,
  }),
  client({ id: 'client-3', position: 3, name: 'Almazen', visible: false }),
]

const TESTIMONIALS: readonly Testimonial[] = [
  {
    id: 'testimonial-1',
    position: 1,
    quote: 'Pasamos del cuaderno a la tienda.',
    authorName: 'Rosa Campos',
    authorRole: 'Gerenta',
    company: 'Tentaciones Gourmet',
    status: 'published',
    updatedAt: NOW,
  },
  {
    id: 'testimonial-2',
    position: 2,
    quote: 'Entendieron lo que necesitábamos.',
    authorName: 'Miguel Arana',
    authorRole: '',
    company: 'Colegio La Unión',
    status: 'draft',
    updatedAt: NOW,
  },
]

const LOGO: MediaAsset = {
  id: LOGO_ID,
  url: 'https://s.public.blob.vercel-storage.com/la-union.png',
  pathname: 'la-union.png',
  filename: 'la-union.png',
  contentType: 'image/png',
  sizeBytes: 2048,
  width: 400,
  height: 160,
  altText: 'Logo del Colegio La Unión',
  uploadedBy: null,
  createdAt: NOW,
  updatedAt: NOW,
}

const lastForm = (action: {
  mock: { lastCall: [FormState, FormData] | undefined }
}) => Object.fromEntries(action.mock.lastCall?.[1] ?? new FormData())

beforeEach(() => {
  mocks.listClients.mockResolvedValue(CLIENTS)
  mocks.listTestimonials.mockResolvedValue(TESTIMONIALS)
  mocks.listAll.mockResolvedValue([LOGO])
  mocks.saveClientAction.mockImplementation(saved('Cliente agregado.'))
  mocks.deleteClientAction.mockImplementation(saved('Cliente eliminado.'))
  mocks.saveTestimonialAction.mockImplementation(saved('Testimonio agregado.'))
  mocks.deleteTestimonialAction.mockImplementation(
    saved('Testimonio eliminado.'),
  )
  mocks.setClientVisibleAction.mockImplementation(saved('Oculto en la web.'))
  mocks.reorderClientsAction.mockImplementation(saved('Orden guardado.'))
  mocks.reorderTestimonialsAction.mockImplementation(saved('Orden guardado.'))
})

const cardOf = (name: string) =>
  screen.getByRole('heading', { name }).closest('[draggable]')!

const renderScreen = async (pestana?: string) =>
  render(await ClientsScreen({ searchParams: pestana ? { pestana } : {} }))

describe('ClientsScreen · clients', () => {
  it('shows each client card in order, with its link and visibility', async () => {
    // Act
    await renderScreen()

    // Assert
    expect(mocks.requireUser).toHaveBeenCalled()
    expect(
      screen.getByRole('heading', { name: 'Clientes y testimonios' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Clientes · 3' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(
      screen.getByRole('link', { name: 'Testimonios · 2' }),
    ).toHaveAttribute('href', '/admin/clientes?pestana=testimonios')
    const names = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)
    expect(names).toEqual([
      'Tentaciones Gourmet',
      'Colegio La Unión',
      'Almazen',
    ])
    expect(screen.getByText('launion.edu.pe')).toBeInTheDocument()
    expect(screen.getAllByText('Sin enlace')).toHaveLength(2)
    expect(screen.getByText('Oculto')).toBeInTheDocument()
    expect(
      document.querySelector('[data-alt="Logo del Colegio La Unión"]'),
    ).not.toBeNull()
  })

  it('hides a client at once and saves it', async () => {
    // Arrange
    const user = userEvent.setup()
    await renderScreen()
    const toggle = screen.getByRole('switch', {
      name: 'Mostrar Tentaciones Gourmet en la web',
    })

    // Act
    await user.click(toggle)

    // Assert
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    expect(mocks.setClientVisibleAction).toHaveBeenCalledWith('client-1', false)
    await waitFor(() => expect(mocks.router.refresh).toHaveBeenCalled())
  })

  it('puts the switch back when saving fails', async () => {
    // Arrange
    mocks.setClientVisibleAction.mockResolvedValue({
      status: 'error',
      message: 'Ese cliente ya no existe.',
    })
    const user = userEvent.setup()
    await renderScreen()
    const toggle = screen.getByRole('switch', {
      name: 'Mostrar Almazen en la web',
    })

    // Act
    await user.click(toggle)

    // Assert
    await waitFor(() => expect(toggle).toHaveAttribute('aria-checked', 'false'))
  })

  it('moves a client down and saves the new order', async () => {
    // Arrange
    const user = userEvent.setup()
    await renderScreen()

    // Act
    await user.click(
      screen.getByRole('button', { name: 'Bajar Tentaciones Gourmet' }),
    )

    // Assert
    expect(mocks.reorderClientsAction).toHaveBeenCalledWith([
      'client-2',
      'client-1',
      'client-3',
    ])
    expect(
      screen.getByRole('button', { name: 'Subir Colegio La Unión' }),
    ).toBeDisabled()
  })

  it('drags a client onto another and shows why the order was refused', async () => {
    // Arrange
    mocks.reorderClientsAction.mockResolvedValue({
      status: 'error',
      message: 'La lista cambió mientras la ordenabas. Recarga la página.',
    })
    await renderScreen()

    // Act
    fireEvent.dragStart(cardOf('Almazen'))
    fireEvent.dragOver(cardOf('Tentaciones Gourmet'))
    fireEvent.drop(cardOf('Tentaciones Gourmet'))

    // Assert
    expect(mocks.reorderClientsAction).toHaveBeenCalledWith([
      'client-3',
      'client-1',
      'client-2',
    ])
    expect(
      await screen.findByText(
        'La lista cambió mientras la ordenabas. Recarga la página.',
      ),
    ).toBeInTheDocument()
  })

  it('adds a client with a logo from the library', async () => {
    // Arrange
    const user = userEvent.setup()
    await renderScreen()

    // Act
    await user.click(
      screen.getAllByRole('button', { name: /Agregar cliente/ })[0]!,
    )
    const dialog = screen.getByRole('dialog', { name: 'Agregar cliente' })
    await user.type(within(dialog).getByLabelText('Nombre'), 'RK Power')
    await user.type(
      within(dialog).getByLabelText('Enlace (opcional)'),
      'https://rkpower.pe',
    )
    await user.click(
      within(dialog).getByRole('button', { name: 'Elegir logo' }),
    )
    await user.click(screen.getByRole('button', { name: 'Usar el logo' }))
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }))

    // Assert
    await waitFor(() =>
      expect(lastForm(mocks.saveClientAction)).toEqual({
        id: '',
        name: 'RK Power',
        siteUrl: 'https://rkpower.pe',
        logoMediaId: LOGO_ID,
      }),
    )
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Agregar cliente' }),
      ).not.toBeInTheDocument(),
    )
  })

  it('shows the errors of a client that cannot be saved', async () => {
    // Arrange
    mocks.saveClientAction.mockResolvedValue({
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: { name: 'Nombre: no puede quedar vacío.' },
    })
    const user = userEvent.setup()
    await renderScreen()

    // Act
    await user.click(screen.getByRole('button', { name: 'Editar Almazen' }))
    const dialog = screen.getByRole('dialog', { name: 'Editar cliente' })
    await user.clear(within(dialog).getByLabelText('Nombre'))
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }))

    // Assert
    expect(
      await within(dialog).findByText('Nombre: no puede quedar vacío.'),
    ).toBeInTheDocument()
  })

  it('removes the logo of a client and deletes a client after asking', async () => {
    // Arrange
    const user = userEvent.setup()
    await renderScreen()

    // Act
    await user.click(
      screen.getByRole('button', { name: 'Editar Colegio La Unión' }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Editar cliente' })
    await user.click(within(dialog).getByRole('button', { name: 'Quitar' }))
    expect(
      within(dialog).getByRole('button', { name: 'Elegir logo' }),
    ).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Eliminar' }))
    const confirm = screen.getByRole('dialog', {
      name: '¿Eliminar Colegio La Unión?',
    })
    await user.click(
      within(confirm).getByRole('button', { name: 'Sí, eliminar' }),
    )

    // Assert
    await waitFor(() =>
      expect(lastForm(mocks.deleteClientAction)).toEqual({ id: 'client-2' }),
    )
  })
})

describe('ClientsScreen · testimonials', () => {
  it('lists testimonials with their author and status', async () => {
    // Act
    await renderScreen('testimonios')

    // Assert
    expect(mocks.listAll).not.toHaveBeenCalled()
    expect(
      screen.getByRole('link', { name: 'Testimonios · 2' }),
    ).toHaveAttribute('aria-current', 'page')
    expect(
      screen.getByText('«Pasamos del cuaderno a la tienda.»'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Rosa Campos · Gerenta · Tentaciones Gourmet'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Miguel Arana · Colegio La Unión'),
    ).toBeInTheDocument()
    expect(screen.getByText('Publicado')).toBeInTheDocument()
    expect(screen.getByText('Borrador')).toBeInTheDocument()
  })

  it('moves a testimonial up and saves the order', async () => {
    // Arrange
    const user = userEvent.setup()
    await renderScreen('testimonios')

    // Act
    await user.click(
      screen.getByRole('button', {
        name: 'Subir el testimonio de Miguel Arana',
      }),
    )

    // Assert
    expect(mocks.reorderTestimonialsAction).toHaveBeenCalledWith([
      'testimonial-2',
      'testimonial-1',
    ])
  })

  it('edits a testimonial and publishes it', async () => {
    // Arrange
    const user = userEvent.setup()
    await renderScreen('testimonios')

    // Act
    await user.click(
      screen.getByRole('button', {
        name: 'Editar el testimonio de Miguel Arana',
      }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Editar testimonio' })
    await user.type(
      within(dialog).getByLabelText('Cargo (opcional)'),
      'Director',
    )
    await user.click(within(dialog).getByRole('combobox'))
    await user.click(
      screen.getByRole('option', { name: 'Publicado en la web' }),
    )
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }))

    // Assert
    await waitFor(() =>
      expect(lastForm(mocks.saveTestimonialAction)).toEqual({
        id: 'testimonial-2',
        quote: 'Entendieron lo que necesitábamos.',
        authorName: 'Miguel Arana',
        authorRole: 'Director',
        company: 'Colegio La Unión',
        status: 'published',
      }),
    )
  })

  it('invites to add the first testimonial when there are none', async () => {
    // Arrange
    mocks.listTestimonials.mockResolvedValue([])
    const user = userEvent.setup()
    await renderScreen('testimonios')

    // Act
    await user.click(
      screen.getAllByRole('button', { name: 'Agregar testimonio' })[1]!,
    )

    // Assert
    expect(
      screen.getByRole('heading', { name: 'Aún no hay testimonios' }),
    ).toBeInTheDocument()
    const dialog = screen.getByRole('dialog', { name: 'Agregar testimonio' })
    expect(
      within(dialog).getByText(/Tus clientes: Tentaciones Gourmet/),
    ).toBeInTheDocument()
    expect(
      within(dialog).queryByRole('button', { name: 'Eliminar' }),
    ).not.toBeInTheDocument()
  })
})
