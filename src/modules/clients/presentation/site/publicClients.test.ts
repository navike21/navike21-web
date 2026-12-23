import type { MediaAsset } from '@modules/media'

import type { Client } from '../../domain/client'

const mocks = vi.hoisted(() => ({
  list: vi.fn<() => Promise<readonly Client[]>>(),
  findByIds:
    vi.fn<(ids: readonly string[]) => Promise<readonly MediaAsset[]>>(),
}))

vi.mock('next/server', () => ({ connection: async () => undefined }))
vi.mock('@modules/media', () => ({
  getMediaCatalog: () => ({ findByIds: mocks.findByIds }),
}))
vi.mock('../../composition', () => ({
  getClientDeps: () => ({ clients: { list: mocks.list } }),
}))

const { loadPublicClients, toPublicClients } = await import('./publicClients')

const client = (overrides: Partial<Client>): Client => ({
  id: 'client-1',
  name: 'Tentaciones Gourmet',
  siteUrl: null,
  logoMediaId: null,
  position: 1,
  visible: true,
  updatedAt: new Date('2026-12-20T00:00:00Z'),
  ...overrides,
})

const logo = (id: string): MediaAsset => ({
  id,
  url: `https://s.public.blob.vercel-storage.com/${id}.png`,
  pathname: `${id}.png`,
  filename: 'logo.png',
  contentType: 'image/png',
  sizeBytes: 2048,
  width: 240,
  height: 96,
  altText: 'Logo de La Unión',
  uploadedBy: null,
  createdAt: new Date('2026-12-20T00:00:00Z'),
  updatedAt: new Date('2026-12-20T00:00:00Z'),
})

describe('public clients', () => {
  it('keeps the visible clients in order, with their logos', () => {
    expect(
      toPublicClients(
        [
          client({ id: 'a', name: 'Colegio La Unión', logoMediaId: 'logo-1' }),
          client({ id: 'b', name: 'Oculto', visible: false }),
          client({ id: 'c', name: 'RK Power', logoMediaId: 'missing' }),
        ],
        [logo('logo-1')],
      ),
    ).toEqual([
      {
        name: 'Colegio La Unión',
        logo: {
          url: 'https://s.public.blob.vercel-storage.com/logo-1.png',
          alt: 'Logo de La Unión',
          width: 240,
          height: 96,
        },
      },
      { name: 'RK Power', logo: null },
    ])
  })

  it('reads only the logos of visible clients', async () => {
    // Arrange
    mocks.list.mockResolvedValue([
      client({ id: 'a', logoMediaId: 'logo-1' }),
      client({ id: 'b', logoMediaId: 'logo-2', visible: false }),
    ])
    mocks.findByIds.mockResolvedValue([logo('logo-1')])

    // Act
    const clients = await loadPublicClients()

    // Assert
    expect(mocks.findByIds).toHaveBeenCalledWith(['logo-1'])
    expect(clients).toHaveLength(1)
  })

  it('asks for no logos when no client has one', async () => {
    // Arrange
    mocks.findByIds.mockClear()
    mocks.list.mockResolvedValue([client({})])

    // Act
    await loadPublicClients()

    // Assert
    expect(mocks.findByIds).not.toHaveBeenCalled()
  })
})
