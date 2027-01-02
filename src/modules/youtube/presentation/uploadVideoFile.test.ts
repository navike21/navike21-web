import { uploadVideoFile } from './uploadVideoFile'

type UploadOptions = {
  multipart: boolean
  onUploadProgress?: (event: { percentage: number }) => void
}

const mocks = vi.hoisted(() => ({
  upload:
    vi.fn<
      (
        pathname: string,
        file: File,
        options: UploadOptions,
      ) => Promise<{ url: string; pathname: string }>
    >(),
}))

vi.mock('@vercel/blob/client', () => ({ upload: mocks.upload }))

const fileOf = (type: string, size = 10) =>
  new File([new Uint8Array(size)], 'short.mp4', { type })

describe('uploadVideoFile', () => {
  it('sends the video to the youtube folder and reports progress', async () => {
    // Arrange
    const progress = vi.fn<(percentage: number) => void>()
    mocks.upload.mockImplementationOnce(async (_pathname, _file, options) => {
      options.onUploadProgress?.({ percentage: 50 })
      return {
        url: 'https://s.public.blob.vercel-storage.com/youtube/short-x.mp4',
        pathname: 'youtube/short-x.mp4',
      }
    })

    // Act
    const outcome = await uploadVideoFile(fileOf('video/mp4'), progress)

    // Assert
    expect(outcome).toEqual({
      ok: true,
      file: {
        url: 'https://s.public.blob.vercel-storage.com/youtube/short-x.mp4',
        pathname: 'youtube/short-x.mp4',
        filename: 'short.mp4',
        contentType: 'video/mp4',
        sizeBytes: 10,
      },
    })
    expect(mocks.upload.mock.calls[0]?.[0]).toBe('youtube/short.mp4')
    expect(progress).toHaveBeenCalledWith(50)
  })

  it('refuses other types and empty files before uploading', async () => {
    // Act
    const image = await uploadVideoFile(fileOf('image/png'))
    const empty = await uploadVideoFile(fileOf('video/mp4', 0))

    // Assert
    expect(image).toEqual({
      ok: false,
      message: 'short.mp4 no es MP4, MOV ni WebM.',
    })
    expect(empty).toEqual({ ok: false, message: 'short.mp4 está vacío.' })
  })

  it('reports a failed upload', async () => {
    // Arrange
    mocks.upload.mockRejectedValueOnce(new Error('network'))

    // Act
    const outcome = await uploadVideoFile(fileOf('video/webm'))

    // Assert
    expect(outcome).toEqual({
      ok: false,
      message: 'No pudimos subir short.mp4.',
    })
  })
})
