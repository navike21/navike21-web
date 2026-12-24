import { handleMediaUpload } from './mediaUploadRoute'

const mocks = vi.hoisted(() => ({
  getCurrentSession: vi.fn<() => Promise<unknown>>(),
  handleUpload:
    vi.fn<
      (options: {
        readonly onBeforeGenerateToken: () => Promise<unknown>
      }) => Promise<unknown>
    >(),
}))

vi.mock('@modules/auth', () => ({ getCurrentSession: mocks.getCurrentSession }))
vi.mock('@vercel/blob/client', () => ({ handleUpload: mocks.handleUpload }))
vi.mock('../composition', () => ({ readBlobToken: () => 'token' }))

const request = (body: unknown): Request =>
  new Request('https://navike21.com/admin/biblioteca/subir', {
    method: 'POST',
    body: JSON.stringify(body),
  })

describe('media upload route', () => {
  it('turns away people without a session', async () => {
    // Arrange
    mocks.getCurrentSession.mockResolvedValue(null)

    // Act
    const response = await handleMediaUpload(request({ type: 'x' }))

    // Assert
    expect(response.status).toBe(401)
    expect(mocks.handleUpload).not.toHaveBeenCalled()
  })

  it('hands out an upload token limited to web images', async () => {
    // Arrange
    mocks.getCurrentSession.mockResolvedValue({ user: {} })
    mocks.handleUpload.mockImplementation(async (options) => ({
      type: 'blob.generate-client-token',
      limits: await options.onBeforeGenerateToken(),
    }))

    // Act
    const response = await handleMediaUpload(
      request({ type: 'blob.generate-client-token' }),
    )
    const body = await response.json()

    // Assert
    expect(response.status).toBe(200)
    expect(body.limits).toEqual({
      allowedContentTypes: [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/avif',
        'image/svg+xml',
      ],
      maximumSizeInBytes: 8 * 1024 * 1024,
      addRandomSuffix: true,
    })
  })

  it('rejects malformed requests and store errors', async () => {
    // Arrange
    mocks.getCurrentSession.mockResolvedValue({ user: {} })
    mocks.handleUpload.mockRejectedValue(new Error('store'))

    // Act
    const malformed = await handleMediaUpload(request('text'))
    const failed = await handleMediaUpload(request({ type: 'x' }))

    // Assert
    expect(malformed.status).toBe(400)
    expect(failed.status).toBe(400)
  })
})
