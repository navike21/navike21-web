import type { FormState } from '@shared/ui'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { chooseOption } from '../../../test/chooseOption'
import type { MediaAsset, MediaReference } from '../domain/media'
import { MediaDetailPanel } from './MediaDetailPanel'
import { MediaFilters } from './MediaFilters'
import { MediaUploader } from './MediaUploader'

const mocks = vi.hoisted(() => ({
  router: {
    replace: vi.fn<(href: string) => void>(),
    refresh: vi.fn<() => void>(),
  },
  uploadImage: vi.fn<(file: File) => Promise<unknown>>(),
  registerUploadAction: vi.fn<(input: unknown) => Promise<unknown>>(),
  replaceMediaAction: vi.fn<(input: unknown) => Promise<unknown>>(),
  updateAltTextAction: vi.fn<() => Promise<FormState>>(async () => ({
    status: 'success',
    message: 'Texto alternativo guardado.',
  })),
  deleteMediaAction: vi.fn<() => Promise<FormState>>(async () => ({
    status: 'success',
    message: 'Imagen borrada.',
  })),
}))

vi.mock('next/navigation', () => ({ useRouter: () => mocks.router }))
vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <span data-alt={alt} data-src={src} />
  ),
}))
vi.mock('./uploadImage', () => ({ uploadImage: mocks.uploadImage }))
vi.mock('./mediaActions', () => ({
  registerUploadAction: mocks.registerUploadAction,
  replaceMediaAction: mocks.replaceMediaAction,
  updateAltTextAction: mocks.updateAltTextAction,
  deleteMediaAction: mocks.deleteMediaAction,
}))

const asset: MediaAsset = {
  id: 'media-1',
  url: 'https://s.public.blob.vercel-storage.com/portada.webp',
  pathname: 'portada.webp',
  filename: 'portada.webp',
  contentType: 'image/webp',
  sizeBytes: 412 * 1024,
  width: 1600,
  height: 1000,
  altText: 'Laptop con la tienda',
  uploadedBy: { id: 'u', name: 'José Iván' },
  createdAt: new Date('2026-03-03T15:00:00Z'),
  updatedAt: new Date('2026-03-03T15:00:00Z'),
}

const reference: MediaReference = {
  mediaId: 'media-1',
  ownerType: 'project',
  ownerId: 'p1',
  label: 'Tentaciones Gourmet · portada',
  href: '/admin/proyectos/p1',
}

const file = new File(['x'], 'nueva.webp', { type: 'image/webp' })

describe('MediaUploader', () => {
  it('uploads and registers each chosen file', async () => {
    // Arrange
    mocks.uploadImage.mockResolvedValue({
      ok: true,
      file: { url: 'u', filename: 'nueva.webp', width: 1, height: 1 },
    })
    mocks.registerUploadAction.mockResolvedValue({ ok: true, id: 'x' })
    render(<MediaUploader />)
    const input = screen.getByLabelText(/Arrastra imágenes/)

    // Act
    await userEvent.upload(input, file)

    // Assert
    expect(
      await screen.findByText(
        'Subimos 1 imagen. Agrégale su texto alternativo.',
      ),
    ).toBeInTheDocument()
    expect(mocks.router.refresh).toHaveBeenCalled()
  })

  it('lists the files that could not be uploaded', async () => {
    // Arrange
    mocks.uploadImage.mockResolvedValue({ ok: false, message: 'falló a.webp' })
    const { container } = render(<MediaUploader />)
    const label = container.querySelector('label')

    // Act
    if (label) {
      fireEvent.dragOver(label)
      fireEvent.drop(label, { dataTransfer: { files: [file] } })
    }

    // Assert
    expect(await screen.findByText('falló a.webp')).toBeInTheDocument()
  })

  it('reports a file the server refused', async () => {
    // Arrange
    mocks.uploadImage.mockResolvedValue({
      ok: true,
      file: { url: 'u', filename: 'nueva.webp', width: 1, height: 1 },
    })
    mocks.registerUploadAction.mockResolvedValue({ ok: false, message: 'no' })
    render(<MediaUploader />)
    const input = screen.getByLabelText(/Arrastra imágenes/)

    // Act
    await userEvent.upload(input, file)

    // Assert
    expect(await screen.findByText('nueva.webp: no')).toBeInTheDocument()
  })
})

describe('MediaFilters', () => {
  it('changes the address when a filter changes', async () => {
    // Arrange
    render(
      <MediaFilters query={{ search: '', usage: 'all', sort: 'recent' }} />,
    )

    // Act
    const user = userEvent.setup()
    await chooseOption(user, 'Usada en', 'Sin usar')
    await chooseOption(user, 'Orden', 'Nombre')

    // Assert
    expect(mocks.router.replace).toHaveBeenCalledWith(
      '/admin/biblioteca?uso=sin-usar',
    )
    expect(mocks.router.replace).toHaveBeenCalledWith(
      '/admin/biblioteca?orden=nombre',
    )
  })

  it('searches after a short pause', async () => {
    // Arrange
    render(
      <MediaFilters query={{ search: '', usage: 'all', sort: 'recent' }} />,
    )

    // Act
    await userEvent.type(
      screen.getByLabelText('Buscar por nombre o texto alternativo'),
      'logo',
    )

    // Assert
    await waitFor(() =>
      expect(mocks.router.replace).toHaveBeenCalledWith(
        '/admin/biblioteca?q=logo',
      ),
    )
  })
})

describe('MediaDetailPanel', () => {
  it('shows the file data and where it is used, and blocks deleting', () => {
    // Arrange
    render(
      <MediaDetailPanel
        asset={asset}
        references={[reference]}
        closeHref="/admin/biblioteca"
      />,
    )

    // Act
    const deleteButton = screen.getByRole('button', { name: 'Borrar' })

    // Assert
    expect(screen.getByText(/1600 × 1000 · 412 KB/)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Tentaciones Gourmet · portada/ }),
    ).toHaveAttribute('href', '/admin/proyectos/p1')
    expect(deleteButton).toBeDisabled()
  })

  it('keeps a single alternative text when another image is chosen', () => {
    // Arrange
    const other: MediaAsset = {
      ...asset,
      id: 'media-2',
      altText: 'Logo del cliente',
    }
    const { rerender } = render(
      <MediaDetailPanel
        asset={asset}
        references={[]}
        closeHref="/admin/biblioteca"
      />,
    )

    // Act
    rerender(
      <MediaDetailPanel
        asset={other}
        references={[]}
        closeHref="/admin/biblioteca"
      />,
    )

    // Assert
    const fields = screen.getAllByRole('textbox', { name: 'Texto alternativo' })
    expect(fields).toHaveLength(1)
    expect(fields[0]).toHaveValue('Logo del cliente')
    expect(screen.getAllByRole('button', { name: 'Borrar' })).toHaveLength(1)
  })

  it('saves the alternative text', async () => {
    // Arrange
    render(
      <MediaDetailPanel
        asset={asset}
        references={[]}
        closeHref="/admin/biblioteca"
      />,
    )

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Guardar texto' }))

    // Assert
    expect(
      await screen.findByText('Texto alternativo guardado.'),
    ).toBeInTheDocument()
  })

  it('asks before deleting and goes back to the library after', async () => {
    // Arrange
    render(
      <MediaDetailPanel
        asset={asset}
        references={[]}
        closeHref="/admin/biblioteca"
      />,
    )

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Borrar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Sí, borrar' }))

    // Assert
    await waitFor(() =>
      expect(mocks.router.replace).toHaveBeenCalledWith('/admin/biblioteca'),
    )
  })

  it('lets the person cancel a delete', async () => {
    // Arrange
    render(
      <MediaDetailPanel
        asset={asset}
        references={[]}
        closeHref="/admin/biblioteca"
      />,
    )

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Borrar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    // Assert
    expect(screen.getByRole('button', { name: 'Borrar' })).toBeInTheDocument()
  })

  it('replaces the file and shows a failure', async () => {
    // Arrange
    mocks.uploadImage.mockResolvedValue({
      ok: true,
      file: { url: 'u', filename: 'nueva.webp', width: 1, height: 1 },
    })
    mocks.replaceMediaAction.mockResolvedValueOnce({ ok: true, id: 'media-1' })
    mocks.replaceMediaAction.mockResolvedValueOnce({
      ok: false,
      message: 'mal',
    })
    render(
      <MediaDetailPanel
        asset={asset}
        references={[]}
        closeHref="/admin/biblioteca"
      />,
    )

    // Act
    await userEvent.upload(screen.getByLabelText('Reemplazar'), file)
    await userEvent.upload(screen.getByLabelText('Reemplazar'), file)

    // Assert
    expect(await screen.findByText('mal')).toBeInTheDocument()
    expect(mocks.router.refresh).toHaveBeenCalled()
  })

  it('copies the public link', async () => {
    // Arrange
    const writeText = vi.fn<(text: string) => Promise<void>>(
      async () => undefined,
    )
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    render(
      <MediaDetailPanel
        asset={asset}
        references={[]}
        closeHref="/admin/biblioteca"
      />,
    )

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }))

    // Assert
    expect(writeText).toHaveBeenCalledWith(asset.url)
    expect(await screen.findByText('Enlace copiado')).toBeInTheDocument()
  })
})
