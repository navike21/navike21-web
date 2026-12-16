import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { MediaChoice } from '../domain/media'
import { MediaPicker } from './MediaPicker'

const mocks = vi.hoisted(() => ({
  uploadImage: vi.fn<(file: File) => Promise<unknown>>(),
  registerUploadAction: vi.fn<(input: unknown) => Promise<unknown>>(),
}))

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <span data-alt={alt} data-src={src} />
  ),
}))
vi.mock('./uploadImage', () => ({ uploadImage: mocks.uploadImage }))
vi.mock('./mediaActions', () => ({
  registerUploadAction: mocks.registerUploadAction,
}))

const choice = (id: string, filename: string): MediaChoice => ({
  id,
  url: `https://s.public.blob.vercel-storage.com/${filename}`,
  filename,
  altText: '',
  width: 1600,
  height: 1000,
})

const CHOICES = [choice('a', 'portada.webp'), choice('b', 'equipo.webp')]

const renderPicker = (multiple: boolean) => {
  const onConfirm = vi.fn<(ids: readonly string[]) => void>()
  const onUploaded = vi.fn<(asset: MediaChoice) => void>()
  render(
    <MediaPicker
      title="Elegir portada"
      choices={CHOICES}
      selectedIds={[]}
      multiple={multiple}
      onConfirm={onConfirm}
      onClose={() => undefined}
      onUploaded={onUploaded}
    />,
  )
  return { onConfirm, onUploaded }
}

describe('media picker', () => {
  it('keeps one image when only one is allowed', async () => {
    // Arrange
    const user = userEvent.setup()
    const { onConfirm } = renderPicker(false)

    // Act
    await user.click(screen.getByRole('button', { name: /portada\.webp/ }))
    await user.click(screen.getByRole('button', { name: /equipo\.webp/ }))
    await user.click(screen.getByRole('button', { name: 'Usar esta imagen' }))

    // Assert
    expect(onConfirm).toHaveBeenCalledWith(['b'])
  })

  it('adds several images to a gallery', async () => {
    // Arrange
    const user = userEvent.setup()
    const { onConfirm } = renderPicker(true)

    // Act
    await user.click(screen.getByRole('button', { name: /portada\.webp/ }))
    await user.click(screen.getByRole('button', { name: /equipo\.webp/ }))
    await user.click(screen.getByRole('button', { name: 'Agregar' }))

    // Assert
    expect(onConfirm).toHaveBeenCalledWith(['a', 'b'])
  })

  it('filters by file name', async () => {
    // Arrange
    const user = userEvent.setup()
    renderPicker(false)

    // Act
    await user.type(screen.getByLabelText('Buscar imagen'), 'equipo')

    // Assert
    expect(
      screen.queryByRole('button', { name: /portada\.webp/ }),
    ).not.toBeInTheDocument()
  })

  it('selects an image right after uploading it', async () => {
    // Arrange
    const user = userEvent.setup()
    const uploaded = choice('c', 'nueva.webp')
    mocks.uploadImage.mockResolvedValue({ ok: true, file: {} })
    mocks.registerUploadAction.mockResolvedValue({ ok: true, asset: uploaded })
    const { onUploaded } = renderPicker(false)
    const file = new File(['x'], 'nueva.webp', { type: 'image/webp' })

    // Act
    await user.upload(screen.getByLabelText(/Subir nuevas/), file)

    // Assert
    await waitFor(() => expect(onUploaded).toHaveBeenCalledWith(uploaded))
    expect(screen.getByText('1 imagen elegida')).toBeInTheDocument()
  })

  it('explains why an upload failed', async () => {
    // Arrange
    const user = userEvent.setup()
    mocks.uploadImage.mockResolvedValue({
      ok: false,
      message: 'La imagen pesa más de 8 MB.',
    })
    renderPicker(false)
    const file = new File(['x'], 'grande.webp', { type: 'image/webp' })

    // Act
    await user.upload(screen.getByLabelText(/Subir nuevas/), file)

    // Assert
    expect(
      await screen.findByText('La imagen pesa más de 8 MB.'),
    ).toBeInTheDocument()
  })
})
