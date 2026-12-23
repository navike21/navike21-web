import type { Client, ClientContent } from '../domain/client'
import type {
  ClientMedia,
  ClientRepository,
  TestimonialRepository,
} from '../domain/clientPorts'
import type { Testimonial, TestimonialContent } from '../domain/testimonial'
import {
  clientsAdminHref,
  deleteClient,
  deleteTestimonial,
  listClients,
  listTestimonials,
  reorderClients,
  reorderTestimonials,
  saveClient,
  saveTestimonial,
  setClientVisible,
  type ClientDeps,
} from './clientUseCases'

const NOW = new Date('2026-12-23T12:00:00Z')

const CLIENT: Client = {
  id: 'client-1',
  position: 1,
  name: 'Tentaciones Gourmet',
  siteUrl: null,
  logoMediaId: null,
  visible: true,
  updatedAt: NOW,
}

const QUOTE: TestimonialContent = {
  quote: 'Pasamos del cuaderno a la tienda.',
  authorName: 'Rosa Campos',
  authorRole: 'Gerenta',
  company: 'Tentaciones Gourmet',
  status: 'draft',
}

const TESTIMONIAL: Testimonial = {
  ...QUOTE,
  id: 'testimonial-1',
  position: 1,
  updatedAt: NOW,
}

const createDeps = ({
  clients = [CLIENT],
  testimonials = [TESTIMONIAL],
  existingMedia = ['logo-1'],
}: {
  clients?: readonly Client[]
  testimonials?: readonly Testimonial[]
  existingMedia?: readonly string[]
} = {}) => {
  const clientRepo = {
    list: vi.fn<ClientRepository['list']>(async () => clients),
    findById: vi.fn<ClientRepository['findById']>(
      async (id) => clients.find((client) => client.id === id) ?? null,
    ),
    create: vi.fn<ClientRepository['create']>(
      async (content: ClientContent) => ({
        ...CLIENT,
        ...content,
        id: 'client-new',
        position: clients.length + 1,
      }),
    ),
    update: vi.fn<ClientRepository['update']>(async () => undefined),
    setVisible: vi.fn<ClientRepository['setVisible']>(async () => undefined),
    reorder: vi.fn<ClientRepository['reorder']>(async () => undefined),
    delete: vi.fn<ClientRepository['delete']>(async () => undefined),
  } satisfies ClientRepository
  const testimonialRepo = {
    list: vi.fn<TestimonialRepository['list']>(async () => testimonials),
    findById: vi.fn<TestimonialRepository['findById']>(
      async (id) => testimonials.find((item) => item.id === id) ?? null,
    ),
    create: vi.fn<TestimonialRepository['create']>(async (content) => ({
      ...TESTIMONIAL,
      ...content,
      id: 'testimonial-new',
    })),
    update: vi.fn<TestimonialRepository['update']>(async () => undefined),
    reorder: vi.fn<TestimonialRepository['reorder']>(async () => undefined),
    delete: vi.fn<TestimonialRepository['delete']>(async () => undefined),
  } satisfies TestimonialRepository
  const media = {
    findExisting: vi.fn<ClientMedia['findExisting']>(
      async () => new Set(existingMedia),
    ),
    syncReferences: vi.fn<ClientMedia['syncReferences']>(async () => undefined),
  } satisfies ClientMedia
  const deps: ClientDeps = {
    clients: clientRepo,
    testimonials: testimonialRepo,
    media,
  }
  return { deps, clients: clientRepo, testimonials: testimonialRepo, media }
}

describe('client use cases', () => {
  it('links each tab of the gestor', () => {
    // Act & Assert
    expect(clientsAdminHref('clients')).toBe('/admin/clientes')
    expect(clientsAdminHref('testimonials')).toBe(
      '/admin/clientes?pestana=testimonios',
    )
  })

  it('lists clients and testimonials in their order', async () => {
    // Arrange
    const { deps } = createDeps()

    // Act & Assert
    expect(await listClients(deps)).toEqual([CLIENT])
    expect(await listTestimonials(deps)).toEqual([TESTIMONIAL])
  })

  it('adds a client at the end and marks its logo as used', async () => {
    // Arrange
    const { deps, clients, media } = createDeps()

    // Act
    const result = await saveClient(deps, {
      id: null,
      content: {
        name: ' RK Power ',
        siteUrl: 'https://rkpower.pe',
        logoMediaId: 'logo-1',
      },
    })

    // Assert
    expect(result.ok).toBe(true)
    expect(clients.create).toHaveBeenCalledWith({
      name: 'RK Power',
      siteUrl: 'https://rkpower.pe',
      logoMediaId: 'logo-1',
    })
    expect(media.syncReferences).toHaveBeenCalledWith('client-new', [
      {
        mediaId: 'logo-1',
        label: 'Cliente · RK Power',
        href: '/admin/clientes',
      },
    ])
  })

  it('updates a client and frees a logo that was removed', async () => {
    // Arrange
    const { deps, clients, media } = createDeps()

    // Act
    const result = await saveClient(deps, {
      id: 'client-1',
      content: { name: 'Tentaciones', siteUrl: null, logoMediaId: null },
    })

    // Assert
    expect(result.ok).toBe(true)
    expect(clients.update).toHaveBeenCalledWith('client-1', {
      name: 'Tentaciones',
      siteUrl: null,
      logoMediaId: null,
    })
    expect(media.syncReferences).toHaveBeenCalledWith('client-1', [])
  })

  it('refuses a missing client or a logo that left the library', async () => {
    // Arrange
    const { deps, clients } = createDeps({ existingMedia: [] })

    // Act
    const missing = await saveClient(deps, {
      id: 'client-9',
      content: { name: 'Nadie', siteUrl: null, logoMediaId: null },
    })
    const noLogo = await saveClient(deps, {
      id: null,
      content: { name: 'Almazen', siteUrl: null, logoMediaId: 'logo-1' },
    })

    // Assert
    expect(missing).toEqual({ ok: false, error: { code: 'CLIENT_NOT_FOUND' } })
    expect(noLogo).toEqual({ ok: false, error: { code: 'MEDIA_NOT_FOUND' } })
    expect(clients.create).not.toHaveBeenCalled()
  })

  it('shows or hides a client', async () => {
    // Arrange
    const { deps, clients } = createDeps()

    // Act
    const hidden = await setClientVisible(deps, {
      id: 'client-1',
      visible: false,
    })
    const missing = await setClientVisible(deps, {
      id: 'client-9',
      visible: true,
    })

    // Assert
    expect(hidden.ok).toBe(true)
    expect(clients.setVisible).toHaveBeenCalledWith('client-1', false)
    expect(missing).toEqual({ ok: false, error: { code: 'CLIENT_NOT_FOUND' } })
  })

  it('saves a full order and refuses one that repeats or leaves out', async () => {
    // Arrange
    const second = { ...CLIENT, id: 'client-2', position: 2 }
    const { deps, clients } = createDeps({ clients: [CLIENT, second] })

    // Act
    const saved = await reorderClients(deps, ['client-2', 'client-1'])
    const repeated = await reorderClients(deps, ['client-1', 'client-1'])
    const partial = await reorderClients(deps, ['client-1'])

    // Assert
    expect(saved.ok).toBe(true)
    expect(clients.reorder).toHaveBeenCalledTimes(1)
    expect(clients.reorder).toHaveBeenCalledWith(['client-2', 'client-1'])
    expect(repeated).toEqual({ ok: false, error: { code: 'INVALID_ORDER' } })
    expect(partial).toEqual({ ok: false, error: { code: 'INVALID_ORDER' } })
  })

  it('deletes a client and frees its logo first', async () => {
    // Arrange
    const { deps, clients, media } = createDeps()

    // Act
    const deleted = await deleteClient(deps, 'client-1')
    const missing = await deleteClient(deps, 'client-9')

    // Assert
    expect(deleted.ok).toBe(true)
    expect(media.syncReferences).toHaveBeenCalledWith('client-1', [])
    expect(clients.delete).toHaveBeenCalledWith('client-1')
    expect(missing).toEqual({ ok: false, error: { code: 'CLIENT_NOT_FOUND' } })
  })
})

describe('testimonial use cases', () => {
  it('adds a testimonial without the quote marks', async () => {
    // Arrange
    const { deps, testimonials } = createDeps()

    // Act
    const result = await saveTestimonial(deps, {
      id: null,
      content: { ...QUOTE, quote: '«Muy rápidos.»' },
    })

    // Assert
    expect(result.ok).toBe(true)
    expect(testimonials.create).toHaveBeenCalledWith({
      ...QUOTE,
      quote: 'Muy rápidos.',
    })
  })

  it('updates a testimonial, and refuses an empty quote or a missing one', async () => {
    // Arrange
    const { deps, testimonials } = createDeps()

    // Act
    const updated = await saveTestimonial(deps, {
      id: 'testimonial-1',
      content: { ...QUOTE, status: 'published' },
    })
    const empty = await saveTestimonial(deps, {
      id: null,
      content: { ...QUOTE, quote: ' «» ' },
    })
    const missing = await saveTestimonial(deps, {
      id: 'testimonial-9',
      content: QUOTE,
    })

    // Assert
    expect(updated.ok).toBe(true)
    expect(testimonials.update).toHaveBeenCalledWith('testimonial-1', {
      ...QUOTE,
      status: 'published',
    })
    expect(empty).toEqual({ ok: false, error: { code: 'EMPTY_QUOTE' } })
    expect(missing).toEqual({
      ok: false,
      error: { code: 'TESTIMONIAL_NOT_FOUND' },
    })
  })

  it('reorders and deletes testimonials', async () => {
    // Arrange
    const { deps, testimonials } = createDeps()

    // Act
    const reordered = await reorderTestimonials(deps, ['testimonial-1'])
    const invalid = await reorderTestimonials(deps, [])
    const deleted = await deleteTestimonial(deps, 'testimonial-1')
    const missing = await deleteTestimonial(deps, 'testimonial-9')

    // Assert
    expect(reordered.ok).toBe(true)
    expect(invalid).toEqual({ ok: false, error: { code: 'INVALID_ORDER' } })
    expect(deleted.ok).toBe(true)
    expect(testimonials.delete).toHaveBeenCalledWith('testimonial-1')
    expect(missing).toEqual({
      ok: false,
      error: { code: 'TESTIMONIAL_NOT_FOUND' },
    })
  })
})
