import type * as VercelBlob from '@vercel/blob'
import { BlobNotFoundError, del, head, type HeadBlobResult } from '@vercel/blob'

import {
  createBlobUrlCheck,
  createVercelBlobStorage,
} from './vercelBlobStorage'

vi.mock('@vercel/blob', async (importOriginal) => ({
  ...(await importOriginal<typeof VercelBlob>()),
  head: vi.fn<typeof head>(),
  del: vi.fn<typeof del>(),
}))

const URL_A = 'https://s.public.blob.vercel-storage.com/a.webp'

const headResult: HeadBlobResult = {
  url: URL_A,
  downloadUrl: `${URL_A}?download=1`,
  pathname: 'a.webp',
  contentType: 'image/webp',
  contentDisposition: 'inline',
  cacheControl: 'public',
  etag: 'etag',
  size: 10,
  uploadedAt: new Date('2026-12-01T00:00:00Z'),
}

describe('Vercel Blob storage', () => {
  it('reads a stored file', async () => {
    // Arrange
    vi.mocked(head).mockResolvedValue(headResult)
    const storage = createVercelBlobStorage('token')

    // Act
    const blob = await storage.find(
      'https://s.public.blob.vercel-storage.com/a.webp',
    )

    // Assert
    expect(blob).toEqual({
      url: 'https://s.public.blob.vercel-storage.com/a.webp',
      pathname: 'a.webp',
      contentType: 'image/webp',
      sizeBytes: 10,
    })
  })

  it('returns nothing for a missing file', async () => {
    // Arrange
    vi.mocked(head).mockRejectedValue(new BlobNotFoundError())
    const storage = createVercelBlobStorage('token')

    // Act
    const blob = await storage.find(
      'https://s.public.blob.vercel-storage.com/x',
    )

    // Assert
    expect(blob).toBeNull()
  })

  it('lets other store errors through', async () => {
    // Arrange
    vi.mocked(head).mockRejectedValue(new Error('down'))
    const storage = createVercelBlobStorage('token')

    // Act
    const finding = storage.find('https://s.public.blob.vercel-storage.com/x')

    // Assert
    await expect(finding).rejects.toThrow('down')
  })

  it('removes a file with the store token', async () => {
    // Arrange
    const storage = createVercelBlobStorage('token')

    // Act
    await storage.remove('https://s.public.blob.vercel-storage.com/x')

    // Assert
    expect(del).toHaveBeenCalledWith(
      'https://s.public.blob.vercel-storage.com/x',
      { token: 'token' },
    )
  })

  it('accepts only https files from our host', () => {
    // Arrange
    const isOwn = createBlobUrlCheck('abc.public.blob.vercel-storage.com')

    // Act
    const checks = [
      'https://abc.public.blob.vercel-storage.com/a.webp',
      'http://abc.public.blob.vercel-storage.com/a.webp',
      'https://other.public.blob.vercel-storage.com/a.webp',
      'not a url',
    ].map(isOwn)

    // Assert
    expect(checks).toEqual([true, false, false, false])
  })
})
