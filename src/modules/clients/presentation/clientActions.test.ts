import type { User } from '@modules/auth'

import type * as ClientUseCases from '../application/clientUseCases'
import {
  deleteClientAction,
  deleteTestimonialAction,
  reorderClientsAction,
  reorderTestimonialsAction,
  saveClientAction,
  saveTestimonialAction,
  setClientVisibleAction,
} from './clientActions'

type UseCases = typeof ClientUseCases

const EDITOR: User = {
  id: 'editor-1',
  email: 'ana@navike21.com',
  name: 'Ana Rojas',
  role: 'editor',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
}

const CLIENT_ID = '0b6f1c2e-3d4a-4b5c-8d9e-0f1a2b3c4d5e'
const LOGO_ID = '1c7a2d3f-4e5b-4c6d-9e0f-1a2b3c4d5e6f'

const OK = { ok: true, value: undefined } as const

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn<(path: string, type?: string) => void>(),
  requireUser: vi.fn<() => Promise<User>>(),
  saveClient: vi.fn<UseCases['saveClient']>(),
  setClientVisible: vi.fn<UseCases['setClientVisible']>(),
  reorderClients: vi.fn<UseCases['reorderClients']>(),
  deleteClient: vi.fn<UseCases['deleteClient']>(),
  saveTestimonial: vi.fn<UseCases['saveTestimonial']>(),
  reorderTestimonials: vi.fn<UseCases['reorderTestimonials']>(),
  deleteTestimonial: vi.fn<UseCases['deleteTestimonial']>(),
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('../application/clientUseCases', () => ({
  CLIENTS_ADMIN_PATH: '/admin/clientes',
  saveClient: mocks.saveClient,
  setClientVisible: mocks.setClientVisible,
  reorderClients: mocks.reorderClients,
  deleteClient: mocks.deleteClient,
  saveTestimonial: mocks.saveTestimonial,
  reorderTestimonials: mocks.reorderTestimonials,
  deleteTestimonial: mocks.deleteTestimonial,
}))
vi.mock('../composition', () => ({ getClientDeps: () => ({}) }))

const form = (values: Record<string, string>): FormData => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

const IDLE = { status: 'idle' } as const

beforeEach(() => {
  mocks.requireUser.mockResolvedValue(EDITOR)
  for (const useCase of [
    mocks.saveClient,
    mocks.setClientVisible,
    mocks.reorderClients,
    mocks.deleteClient,
    mocks.saveTestimonial,
    mocks.reorderTestimonials,
    mocks.deleteTestimonial,
  ]) {
    useCase.mockResolvedValue(OK)
  }
})

describe('client actions', () => {
  it('adds a client and refreshes the gestor and the whole site', async () => {
    // Act
    const state = await saveClientAction(
      IDLE,
      form({
        id: '',
        name: ' RK Power ',
        siteUrl: 'https://rkpower.pe',
        logoMediaId: LOGO_ID,
      }),
    )

    // Assert
    expect(state).toEqual({ status: 'success', message: 'Cliente agregado.' })
    expect(mocks.requireUser).toHaveBeenCalled()
    expect(mocks.saveClient).toHaveBeenCalledWith(
      {},
      {
        id: null,
        content: {
          name: 'RK Power',
          siteUrl: 'https://rkpower.pe',
          logoMediaId: LOGO_ID,
        },
      },
    )
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/clientes')
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('edits a client without link or logo', async () => {
    // Act
    const state = await saveClientAction(
      IDLE,
      form({ id: CLIENT_ID, name: 'Almazen', siteUrl: '', logoMediaId: '' }),
    )

    // Assert
    expect(state).toEqual({ status: 'success', message: 'Cliente guardado.' })
    expect(mocks.saveClient).toHaveBeenCalledWith(
      {},
      {
        id: CLIENT_ID,
        content: { name: 'Almazen', siteUrl: null, logoMediaId: null },
      },
    )
  })

  it('marks the fields to fix and refuses a broken id', async () => {
    // Act
    const fields = await saveClientAction(
      IDLE,
      form({ id: '', name: ' ', siteUrl: 'http://rkpower.pe' }),
    )
    const broken = await saveClientAction(IDLE, form({ id: 'nope', name: 'A' }))

    // Assert
    expect(fields.status).toBe('error')
    expect(fields.fieldErrors).toEqual({
      name: 'Nombre: no puede quedar vacío.',
      siteUrl: 'Enlace: escribe la dirección completa, con https://',
    })
    expect(broken).toEqual({ status: 'error', message: 'Cliente inválido.' })
    expect(mocks.saveClient).not.toHaveBeenCalled()
  })

  it('explains what the use case refused', async () => {
    // Arrange
    mocks.saveClient.mockResolvedValue({
      ok: false,
      error: { code: 'MEDIA_NOT_FOUND' },
    })

    // Act
    const state = await saveClientAction(
      IDLE,
      form({ id: '', name: 'Almazen', siteUrl: '', logoMediaId: LOGO_ID }),
    )

    // Assert
    expect(state).toEqual({
      status: 'error',
      message: 'El logo ya no está en la biblioteca. Elige otro o quítalo.',
    })
  })

  it('shows, hides, orders and deletes clients', async () => {
    // Act
    const hidden = await setClientVisibleAction(CLIENT_ID, false)
    const shown = await setClientVisibleAction(CLIENT_ID, true)
    const badVisible = await setClientVisibleAction('nope', true)
    const ordered = await reorderClientsAction([CLIENT_ID])
    const badOrder = await reorderClientsAction(['nope'])
    const deleted = await deleteClientAction(IDLE, form({ id: CLIENT_ID }))
    const badDelete = await deleteClientAction(IDLE, form({ id: 'nope' }))

    // Assert
    expect(hidden).toEqual({ status: 'success', message: 'Oculto en la web.' })
    expect(shown).toEqual({ status: 'success', message: 'Visible en la web.' })
    expect(badVisible.status).toBe('error')
    expect(mocks.setClientVisible).toHaveBeenCalledWith(
      {},
      { id: CLIENT_ID, visible: false },
    )
    expect(ordered).toEqual({ status: 'success', message: 'Orden guardado.' })
    expect(badOrder).toEqual({ status: 'error', message: 'Orden inválido.' })
    expect(deleted).toEqual({
      status: 'success',
      message: 'Cliente eliminado.',
    })
    expect(badDelete).toEqual({ status: 'error', message: 'Cliente inválido.' })
    expect(mocks.deleteClient).toHaveBeenCalledWith({}, CLIENT_ID)
  })
})

describe('testimonial actions', () => {
  const testimonial = {
    quote: 'Todo ordenado.',
    authorName: 'Rosa Campos',
    authorRole: 'Gerenta',
    company: 'Tentaciones Gourmet',
    status: 'published',
  }

  it('adds and edits testimonials', async () => {
    // Act
    const added = await saveTestimonialAction(
      IDLE,
      form({ id: '', ...testimonial }),
    )
    const edited = await saveTestimonialAction(
      IDLE,
      form({ id: CLIENT_ID, ...testimonial }),
    )

    // Assert
    expect(added).toEqual({
      status: 'success',
      message: 'Testimonio agregado.',
    })
    expect(edited).toEqual({
      status: 'success',
      message: 'Testimonio guardado.',
    })
    expect(mocks.saveTestimonial).toHaveBeenCalledWith(
      {},
      { id: null, content: testimonial },
    )
  })

  it('marks empty fields and refuses a broken id', async () => {
    // Act
    const fields = await saveTestimonialAction(
      IDLE,
      form({ id: '', ...testimonial, quote: '', authorName: '' }),
    )
    const broken = await saveTestimonialAction(
      IDLE,
      form({ id: 'nope', ...testimonial }),
    )

    // Assert
    expect(fields.fieldErrors).toEqual({
      quote: 'Testimonio: no puede quedar vacío.',
      authorName: 'Nombre: no puede quedar vacío.',
    })
    expect(broken).toEqual({ status: 'error', message: 'Testimonio inválido.' })
  })

  it('orders and deletes testimonials', async () => {
    // Arrange
    mocks.deleteTestimonial.mockResolvedValueOnce({
      ok: false,
      error: { code: 'TESTIMONIAL_NOT_FOUND' },
    })

    // Act
    const ordered = await reorderTestimonialsAction([CLIENT_ID])
    const badOrder = await reorderTestimonialsAction(['nope'])
    const missing = await deleteTestimonialAction(IDLE, form({ id: CLIENT_ID }))
    const deleted = await deleteTestimonialAction(IDLE, form({ id: CLIENT_ID }))
    const badDelete = await deleteTestimonialAction(IDLE, form({ id: '' }))

    // Assert
    expect(ordered.status).toBe('success')
    expect(badOrder.status).toBe('error')
    expect(missing).toEqual({
      status: 'error',
      message: 'Ese testimonio ya no existe. Recarga la página.',
    })
    expect(deleted).toEqual({
      status: 'success',
      message: 'Testimonio eliminado.',
    })
    expect(badDelete).toEqual({
      status: 'error',
      message: 'Testimonio inválido.',
    })
  })
})
