import type { MediaAsset, MediaReference } from '../domain/media'
import type {
  BlobStorage,
  MediaRepository,
  StoredBlob,
} from '../domain/mediaPorts'
import {
  cleanFilename,
  deleteMedia,
  getMediaDetail,
  listMedia,
  registerUpload,
  replaceMediaFile,
  syncMediaReferences,
  updateAltText,
  type MediaDeps,
} from './mediaUseCases'

const STORE = 'https://store.public.blob.vercel-storage.com'

const buildAsset = (overrides: Partial<MediaAsset> = {}): MediaAsset => ({
  id: 'media-1',
  url: `${STORE}/medios/portada.webp`,
  pathname: 'medios/portada.webp',
  filename: 'portada.webp',
  contentType: 'image/webp',
  sizeBytes: 400_000,
  width: 1600,
  height: 1000,
  altText: '',
  uploadedBy: { id: 'user-1', name: 'José Iván' },
  createdAt: new Date('2026-12-01T00:00:00Z'),
  updatedAt: new Date('2026-12-01T00:00:00Z'),
  ...overrides,
})

const reference: MediaReference = {
  mediaId: 'media-1',
  ownerType: 'project',
  ownerId: 'project-1',
  label: 'Tentaciones Gourmet · portada',
  href: '/admin/proyectos/project-1',
}

const storedBlob = (overrides: Partial<StoredBlob> = {}): StoredBlob => ({
  url: `${STORE}/medios/nueva.webp`,
  pathname: 'medios/nueva.webp',
  contentType: 'image/webp',
  sizeBytes: 300_000,
  ...overrides,
})

type DepsOptions = {
  readonly stored?: readonly MediaAsset[]
  readonly references?: readonly MediaReference[]
  readonly blob?: StoredBlob | null
  readonly text?: string | null
}

const createDeps = ({
  stored = [buildAsset()],
  references = [],
  blob = storedBlob(),
  text = null,
}: DepsOptions = {}) => {
  const media = {
    list: vi.fn<MediaRepository['list']>(async () => stored),
    findById: vi.fn<MediaRepository['findById']>(
      async (id) => stored.find((asset) => asset.id === id) ?? null,
    ),
    findByIds: vi.fn<MediaRepository['findByIds']>(async () => stored),
    insert: vi.fn<MediaRepository['insert']>(async (asset) =>
      buildAsset({ ...asset, id: 'media-2' }),
    ),
    updateAltText: vi.fn<MediaRepository['updateAltText']>(
      async () => undefined,
    ),
    updateFile: vi.fn<MediaRepository['updateFile']>(async () => undefined),
    delete: vi.fn<MediaRepository['delete']>(async () => undefined),
    totalBytes: vi.fn<MediaRepository['totalBytes']>(async () => 186_000_000),
    referencesTo: vi.fn<MediaRepository['referencesTo']>(
      async () => references,
    ),
    replaceReferences: vi.fn<MediaRepository['replaceReferences']>(
      async () => undefined,
    ),
  } satisfies MediaRepository
  const storage = {
    find: vi.fn<BlobStorage['find']>(async () => blob),
    remove: vi.fn<BlobStorage['remove']>(async () => undefined),
    readText: vi.fn<BlobStorage['readText']>(async () => text),
  } satisfies BlobStorage
  const deps: MediaDeps = {
    media,
    storage,
    isOwnBlobUrl: (url) => url.startsWith(STORE),
  }
  return { deps, media, storage }
}

const upload = {
  url: `${STORE}/medios/nueva.webp`,
  filename: 'C:\\fotos\\nueva.webp',
  width: 1200,
  height: 800,
}

describe('media use cases', () => {
  it('lists the library with the space used', async () => {
    // Arrange
    const { deps } = createDeps()

    // Act
    const library = await listMedia(deps, {
      search: '',
      usage: 'all',
      sort: 'recent',
    })

    // Assert
    expect(library.assets).toHaveLength(1)
    expect(library.totalBytes).toBe(186_000_000)
  })

  it('returns the detail with where the image is used', async () => {
    // Arrange
    const { deps } = createDeps({ references: [reference] })

    // Act
    const detail = await getMediaDetail(deps, 'media-1')

    // Assert
    expect(detail?.references).toEqual([reference])
  })

  it('returns no detail for an unknown image', async () => {
    // Arrange
    const { deps } = createDeps()

    // Act
    const detail = await getMediaDetail(deps, 'missing')

    // Assert
    expect(detail).toBeNull()
  })

  it('registers an upload with the size and type read from the store', async () => {
    // Arrange
    const { deps, media } = createDeps()

    // Act
    const result = await registerUpload(deps, {
      ...upload,
      uploadedById: 'user-1',
    })

    // Assert
    expect(result.ok).toBe(true)
    expect(media.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        filename: 'nueva.webp',
        sizeBytes: 300_000,
        contentType: 'image/webp',
        altText: '',
        uploadedById: 'user-1',
      }),
    )
  })

  it('rejects files that are not in our store', async () => {
    // Arrange
    const { deps, storage } = createDeps()

    // Act
    const result = await registerUpload(deps, {
      ...upload,
      url: 'https://elsewhere.example/foto.webp',
      uploadedById: 'user-1',
    })

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'UPLOAD_NOT_FOUND' } })
    expect(storage.find).not.toHaveBeenCalled()
  })

  it('rejects an upload the store does not have', async () => {
    // Arrange
    const { deps } = createDeps({ blob: null })

    // Act
    const result = await registerUpload(deps, { ...upload, uploadedById: 'u' })

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'UPLOAD_NOT_FOUND' } })
  })

  it('removes a stored file that is too large', async () => {
    // Arrange
    const { deps, storage, media } = createDeps({
      blob: storedBlob({ sizeBytes: 9 * 1024 * 1024 }),
    })

    // Act
    const result = await registerUpload(deps, { ...upload, uploadedById: 'u' })

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'TOO_LARGE' } })
    expect(storage.remove).toHaveBeenCalledWith(storedBlob().url)
    expect(media.insert).not.toHaveBeenCalled()
  })

  it('removes a stored file with impossible dimensions', async () => {
    // Arrange
    const { deps, storage } = createDeps()

    // Act
    const result = await registerUpload(deps, {
      ...upload,
      width: 0,
      uploadedById: 'u',
    })

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'UNSUPPORTED_TYPE' } })
    expect(storage.remove).toHaveBeenCalledOnce()
  })

  it('accepts a plain SVG logo after looking inside it', async () => {
    // Arrange
    const { deps, media, storage } = createDeps({
      blob: storedBlob({
        url: `${STORE}/medios/logo.svg`,
        contentType: 'image/svg+xml',
      }),
      text: '<svg width="632" height="136" viewBox="0 0 632 136"><path d="M0 0H1V1Z" fill="url(#a)"/></svg>',
    })

    // Act
    const result = await registerUpload(deps, {
      ...upload,
      url: `${STORE}/medios/logo.svg`,
      uploadedById: 'u',
    })

    // Assert
    expect(result.ok).toBe(true)
    expect(storage.readText).toHaveBeenCalledWith(`${STORE}/medios/logo.svg`)
    expect(media.insert).toHaveBeenCalledOnce()
  })

  it('removes an SVG that runs code', async () => {
    // Arrange
    const { deps, media, storage } = createDeps({
      blob: storedBlob({
        url: `${STORE}/medios/logo.svg`,
        contentType: 'image/svg+xml',
      }),
      text: '<svg onload="alert(1)"></svg>',
    })

    // Act
    const result = await registerUpload(deps, {
      ...upload,
      url: `${STORE}/medios/logo.svg`,
      uploadedById: 'u',
    })

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'UNSAFE_SVG' } })
    expect(storage.remove).toHaveBeenCalledOnce()
    expect(media.insert).not.toHaveBeenCalled()
  })

  it('saves a tidy alternative text', async () => {
    // Arrange
    const { deps, media } = createDeps()

    // Act
    const result = await updateAltText(deps, {
      id: 'media-1',
      altText: '  Laptop   con la tienda  ',
    })

    // Assert
    expect(result).toEqual({ ok: true, value: 'Laptop con la tienda' })
    expect(media.updateAltText).toHaveBeenCalledWith(
      'media-1',
      'Laptop con la tienda',
    )
  })

  it('does not save text for an unknown image', async () => {
    // Arrange
    const { deps } = createDeps()

    // Act
    const result = await updateAltText(deps, { id: 'nope', altText: 'x' })

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'MEDIA_NOT_FOUND' } })
  })

  it('replaces the file and removes the old one', async () => {
    // Arrange
    const { deps, media, storage } = createDeps()

    // Act
    const result = await replaceMediaFile(deps, { ...upload, id: 'media-1' })

    // Assert
    expect(result.ok).toBe(true)
    expect(media.updateFile).toHaveBeenCalledWith(
      'media-1',
      expect.objectContaining({ url: storedBlob().url }),
    )
    expect(storage.remove).toHaveBeenCalledWith(buildAsset().url)
  })

  it('does not replace an unknown image', async () => {
    // Arrange
    const { deps, media } = createDeps()

    // Act
    const result = await replaceMediaFile(deps, { ...upload, id: 'nope' })

    // Assert
    expect(result.ok).toBe(false)
    expect(media.updateFile).not.toHaveBeenCalled()
  })

  it('keeps the old file when the new one is rejected', async () => {
    // Arrange
    const { deps, media } = createDeps({
      blob: storedBlob({ contentType: 'image/gif' }),
    })

    // Act
    const result = await replaceMediaFile(deps, { ...upload, id: 'media-1' })

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'UNSUPPORTED_TYPE' } })
    expect(media.updateFile).not.toHaveBeenCalled()
  })

  it('deletes an unused image and its file', async () => {
    // Arrange
    const { deps, media, storage } = createDeps()

    // Act
    const result = await deleteMedia(deps, 'media-1')

    // Assert
    expect(result.ok).toBe(true)
    expect(media.delete).toHaveBeenCalledWith('media-1')
    expect(storage.remove).toHaveBeenCalledWith(buildAsset().url)
  })

  it('refuses to delete an image in use', async () => {
    // Arrange
    const { deps, media } = createDeps({ references: [reference] })

    // Act
    const result = await deleteMedia(deps, 'media-1')

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: 'IN_USE', references: 1 },
    })
    expect(media.delete).not.toHaveBeenCalled()
  })

  it('refuses to delete an unknown image', async () => {
    // Arrange
    const { deps } = createDeps()

    // Act
    const result = await deleteMedia(deps, 'nope')

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'MEDIA_NOT_FOUND' } })
  })

  it('stores each reference once per place', async () => {
    // Arrange
    const { deps, media } = createDeps()
    const owner = { ownerType: 'project', ownerId: 'project-1' } as const
    const cover = { mediaId: 'media-1', label: 'portada', href: '/admin/x' }

    // Act
    await syncMediaReferences(deps, owner, [cover, cover])

    // Assert
    expect(media.replaceReferences).toHaveBeenCalledWith(owner, [cover])
  })

  it('keeps only the file name from a path', () => {
    // Arrange
    const values = ['C:\\fotos\\tienda.webp', '/tmp/a/b.png', '   ']

    // Act
    const cleaned = values.map(cleanFilename)

    // Assert
    expect(cleaned).toEqual(['tienda.webp', 'b.png', 'imagen'])
  })
})
