import type { User } from '@modules/auth'
import { render, screen } from '@testing-library/react'

import type { MediaDetail, MediaLibrary } from '../application/mediaUseCases'
import type { MediaAsset } from '../domain/media'
import { MediaLibraryScreen } from './MediaLibraryScreen'

const MEDIA_ID = '1f6f3d2c-1111-4c3d-9a0a-0a1b2c3d4e5f'

const ASSET: MediaAsset = {
  id: MEDIA_ID,
  url: 'https://s.public.blob.vercel-storage.com/portada.webp',
  pathname: 'portada.webp',
  filename: 'portada.webp',
  contentType: 'image/webp',
  sizeBytes: 412 * 1024,
  width: 1600,
  height: 1000,
  altText: '',
  uploadedBy: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
  updatedAt: new Date('2026-12-01T00:00:00Z'),
}

const mocks = vi.hoisted(() => ({
  router: { replace: vi.fn<() => void>(), refresh: vi.fn<() => void>() },
  requireUser: vi.fn<() => Promise<User>>(),
  isConfigured: vi.fn<() => boolean>(),
  listMedia: vi.fn<() => Promise<MediaLibrary>>(),
  getMediaDetail: vi.fn<() => Promise<MediaDetail | null>>(),
}))

vi.mock('next/navigation', () => ({ useRouter: () => mocks.router }))
vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <span data-alt={alt} data-src={src} />
  ),
}))
vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('../composition', () => ({
  getMediaDeps: () => ({}),
  isMediaStorageConfigured: mocks.isConfigured,
}))
vi.mock('../application/mediaUseCases', () => ({
  listMedia: mocks.listMedia,
  getMediaDetail: mocks.getMediaDetail,
}))
vi.mock('./mediaActions', () => ({
  registerUploadAction: vi.fn<() => void>(),
  replaceMediaAction: vi.fn<() => void>(),
  updateAltTextAction: vi.fn<() => void>(),
  deleteMediaAction: vi.fn<() => void>(),
}))

describe('media library screen', () => {
  beforeEach(() => {
    mocks.isConfigured.mockReturnValue(true)
  })

  it('asks to connect storage before anything else', async () => {
    // Arrange
    mocks.isConfigured.mockReturnValue(false)

    // Act
    render(await MediaLibraryScreen({ searchParams: {} }))

    // Assert
    expect(
      screen.getByText(/Falta conectar un almacén de Vercel Blob/),
    ).toBeInTheDocument()
    expect(mocks.listMedia).not.toHaveBeenCalled()
  })

  it('lists images and opens the selected one', async () => {
    // Arrange
    mocks.listMedia.mockResolvedValue({ assets: [ASSET], totalBytes: 1024 })
    mocks.getMediaDetail.mockResolvedValue({ asset: ASSET, references: [] })

    // Act
    render(await MediaLibraryScreen({ searchParams: { imagen: MEDIA_ID } }))

    // Assert
    expect(screen.getAllByText('portada.webp').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Sin texto alternativo').length).toBeGreaterThan(
      0,
    )
    expect(screen.getByText('1 imagen')).toBeInTheDocument()
    expect(mocks.getMediaDetail).toHaveBeenCalledWith({}, MEDIA_ID)
  })

  it('explains an empty search and ignores a bad image id', async () => {
    // Arrange
    mocks.listMedia.mockResolvedValue({ assets: [], totalBytes: 0 })

    // Act
    render(
      await MediaLibraryScreen({ searchParams: { q: 'nada', imagen: 'x' } }),
    )

    // Assert
    expect(
      screen.getByText('Ninguna imagen coincide con la búsqueda.'),
    ).toBeInTheDocument()
    expect(mocks.getMediaDetail).not.toHaveBeenCalled()
  })
})
