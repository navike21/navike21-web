import { createBlobVideoStorage } from './blobVideoStorage'

const mocks = vi.hoisted(() => ({
  del: vi.fn<(url: string, options: { token: string }) => Promise<void>>(
    async () => undefined,
  ),
}))

vi.mock('@vercel/blob', () => ({ del: mocks.del }))

const HOST = 'store.public.blob.vercel-storage.com'
const OWN = `https://${HOST}/youtube/short-abc.mp4`

describe('blob video storage', () => {
  beforeEach(() => {
    mocks.del.mockClear()
  })

  it('accepts only videos of our store and folder', () => {
    // Arrange
    const storage = createBlobVideoStorage({ token: 't', publicHost: HOST })

    // Act & Assert
    expect(storage.isOwnFile(OWN)).toBe(true)
    expect(storage.isOwnFile(`https://${HOST}/medios/a.webp`)).toBe(false)
    expect(storage.isOwnFile('https://evil.example/youtube/a.mp4')).toBe(false)
    expect(storage.isOwnFile(`http://${HOST}/youtube/a.mp4`)).toBe(false)
    expect(storage.isOwnFile('not a url')).toBe(false)
  })

  it('reads the bytes of our file', async () => {
    // Arrange
    const fetcher = vi.fn<typeof fetch>(
      async () => new Response(new Uint8Array([7, 8])),
    )
    const storage = createBlobVideoStorage({
      token: 't',
      publicHost: HOST,
      fetcher,
    })

    // Act
    const bytes = await storage.read(OWN)

    // Assert
    expect(Array.from(bytes ?? [])).toEqual([7, 8])
    expect(fetcher).toHaveBeenCalledWith(OWN, { cache: 'no-store' })
  })

  it('returns null for missing or foreign files', async () => {
    // Arrange
    const fetcher = vi.fn<typeof fetch>(
      async () => new Response(null, { status: 404 }),
    )
    const storage = createBlobVideoStorage({
      token: 't',
      publicHost: HOST,
      fetcher,
    })

    // Act
    const missing = await storage.read(OWN)
    const foreign = await storage.read('https://evil.example/youtube/a.mp4')

    // Assert
    expect(missing).toBeNull()
    expect(foreign).toBeNull()
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('deletes only our own files', async () => {
    // Arrange
    const storage = createBlobVideoStorage({
      token: 'secret',
      publicHost: HOST,
    })

    // Act
    await storage.remove(OWN)
    await storage.remove('https://evil.example/youtube/a.mp4')

    // Assert
    expect(mocks.del).toHaveBeenCalledTimes(1)
    expect(mocks.del).toHaveBeenCalledWith(OWN, { token: 'secret' })
  })
})
