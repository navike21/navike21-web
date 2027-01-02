import { handleVideoUpload } from './videoUploadRoute'

type BeforeToken = (pathname: string) => Promise<Record<string, unknown>>

const mocks = vi.hoisted(() => ({
  session: vi.fn<() => Promise<unknown>>(async () => ({ user: { id: 'u' } })),
  handleUpload:
    vi.fn<
      (options: { onBeforeGenerateToken: BeforeToken }) => Promise<unknown>
    >(),
}))

vi.mock('@modules/auth', () => ({ getCurrentSession: mocks.session }))
vi.mock('@vercel/blob/client', () => ({ handleUpload: mocks.handleUpload }))
vi.mock('../composition', () => ({ readBlobToken: () => 'token' }))

const post = (body: unknown) =>
  new Request('https://navike21.com/admin/youtube/subir', {
    method: 'POST',
    body: JSON.stringify(body),
  })

describe('video upload route', () => {
  it('gives a token only for the youtube folder, with video types and the size limit', async () => {
    // Arrange
    let rules: Record<string, unknown> | undefined
    let refused = false
    mocks.handleUpload.mockImplementationOnce(
      async ({ onBeforeGenerateToken }) => {
        rules = await onBeforeGenerateToken('youtube/short.mp4')
        refused = await onBeforeGenerateToken('medios/a.mp4').then(
          () => false,
          () => true,
        )
        return { type: 'blob.generate-client-token', clientToken: 'x' }
      },
    )

    // Act
    const response = await handleVideoUpload(
      post({ type: 'blob.generate-client-token' }),
    )

    // Assert
    expect(response.status).toBe(200)
    expect(rules).toEqual({
      allowedContentTypes: ['video/mp4', 'video/quicktime', 'video/webm'],
      maximumSizeInBytes: 256 * 1024 * 1024,
      addRandomSuffix: true,
    })
    expect(refused).toBe(true)
  })

  it('refuses signed-out people, bad bodies and Blob errors', async () => {
    // Arrange
    mocks.session.mockResolvedValueOnce(null)
    mocks.handleUpload.mockRejectedValueOnce(new Error('nope'))

    // Act
    const signedOut = await handleVideoUpload(post({ type: 'x' }))
    const badBody = await handleVideoUpload(post('text'))
    const blobError = await handleVideoUpload(post({ type: 'x' }))

    // Assert
    expect([signedOut.status, badBody.status, blobError.status]).toEqual([
      401, 400, 400,
    ])
  })
})
