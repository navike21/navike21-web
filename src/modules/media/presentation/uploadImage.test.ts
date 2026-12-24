import { uploadImage } from './uploadImage'

const mocks = vi.hoisted(() => ({
  upload: vi.fn<(...args: unknown[]) => Promise<{ url: string }>>(),
}))

vi.mock('@vercel/blob/client', () => ({ upload: mocks.upload }))

const imageFile = (type = 'image/webp', size = 1000): File => {
  const file = new File(['x'], 'tienda.webp', { type })
  Object.defineProperty(file, 'size', { value: size })
  return file
}

describe('uploadImage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn<
        () => Promise<{ width: number; height: number; close: () => void }>
      >(async () => ({ width: 1600, height: 1000, close: () => undefined })),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends a valid image and returns what to register', async () => {
    // Arrange
    mocks.upload.mockResolvedValue({ url: 'https://s/tienda.webp' })

    // Act
    const outcome = await uploadImage(imageFile())

    // Assert
    expect(outcome).toEqual({
      ok: true,
      file: {
        url: 'https://s/tienda.webp',
        filename: 'tienda.webp',
        width: 1600,
        height: 1000,
      },
    })
    expect(mocks.upload).toHaveBeenCalledWith(
      'medios/tienda.webp',
      expect.any(File),
      expect.objectContaining({ access: 'public', multipart: false }),
    )
  })

  it('reads the size of an SVG from the drawing itself', async () => {
    // Arrange
    mocks.upload.mockResolvedValue({ url: 'https://s/logo.svg' })
    const logo = new File(
      ['<svg width="632" height="136" viewBox="0 0 632 136"></svg>'],
      'logo.svg',
      { type: 'image/svg+xml' },
    )

    // Act
    const outcome = await uploadImage(logo)

    // Assert
    expect(outcome).toEqual({
      ok: true,
      file: {
        url: 'https://s/logo.svg',
        filename: 'logo.svg',
        width: 632,
        height: 136,
      },
    })
  })

  it('stops files with the wrong type or size before sending', async () => {
    // Arrange
    const files = [imageFile('image/gif'), imageFile('image/png', 9e6)]

    // Act
    const outcomes = await Promise.all(files.map(uploadImage))

    // Assert
    expect(outcomes).toEqual([
      { ok: false, message: 'tienda.webp no es JPG, PNG, WebP, AVIF ni SVG.' },
      { ok: false, message: 'tienda.webp pesa más de 8 MB.' },
    ])
    expect(mocks.upload).not.toHaveBeenCalled()
  })

  it('reports a failed upload', async () => {
    // Arrange
    mocks.upload.mockRejectedValue(new Error('network'))

    // Act
    const outcome = await uploadImage(imageFile())

    // Assert
    expect(outcome).toEqual({
      ok: false,
      message: 'No pudimos subir tienda.webp.',
    })
  })
})
