import type { MediaAsset } from '@modules/media'
import type { FormState } from '@shared/ui'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { Service } from '../domain/service'
import { buildService } from '../testFixtures'
import { ServicesScreen } from './ServicesScreen'

const IMAGE_ID = '2a6f3d2c-1111-4c3d-9a0a-0a1b2c3d4e5f'

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn<() => Promise<unknown>>(async () => ({})),
  listServices: vi.fn<() => Promise<readonly Service[]>>(),
  listAll: vi.fn<() => Promise<readonly MediaAsset[]>>(async () => []),
  notFound: vi.fn<() => never>(() => {
    throw new Error('NOT_FOUND')
  }),
  saveServiceAction: vi.fn<
    (previous: FormState, data: FormData) => Promise<FormState>
  >(async () => ({ status: 'success', message: 'Cambios guardados.' })),
}))

vi.mock('next/navigation', () => ({ notFound: mocks.notFound }))
vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <span data-alt={alt} data-src={src} />
  ),
}))
vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('@modules/media', () => ({
  getMediaCatalog: () => ({ listAll: mocks.listAll }),
}))
vi.mock('@modules/media/client', () => ({
  MediaPicker: ({
    onConfirm,
    onClose,
  }: {
    onConfirm: (ids: readonly string[]) => void
    onClose: () => void
  }) => (
    <button
      type="button"
      onClick={() => {
        onConfirm([IMAGE_ID])
        onClose()
      }}
    >
      Usar la foto
    </button>
  ),
}))
vi.mock('@shared/infrastructure/config', () => ({
  readAppEnv: () => ({ appUrl: 'https://navike21.com' }),
}))
vi.mock('../application/serviceUseCases', () => ({
  listServices: mocks.listServices,
  serviceAdminHref: (key: string) => `/admin/servicios?servicio=${key}`,
}))
vi.mock('../composition', () => ({ getServiceDeps: () => ({}) }))
vi.mock('./serviceActions', () => ({
  saveServiceAction: mocks.saveServiceAction,
}))

const apps = buildService({
  id: 'service-apps',
  key: 'apps',
  position: 2,
  name: 'Software y apps',
  slug: 'software-y-apps',
  imageMediaId: null,
  includes: [],
})

const savedContent = (): Record<string, unknown> => {
  const value = mocks.saveServiceAction.mock.lastCall?.[1]?.get('content')
  return typeof value === 'string' ? JSON.parse(value) : {}
}

beforeEach(() => {
  mocks.listServices.mockResolvedValue([buildService(), apps])
  mocks.listAll.mockResolvedValue([
    {
      id: IMAGE_ID,
      url: 'https://s.public.blob.vercel-storage.com/laptop.webp',
      filename: 'laptop.webp',
      altText: 'Laptop',
      width: 1600,
      height: 1000,
      pathname: 'laptop.webp',
      contentType: 'image/webp',
      sizeBytes: 1000,
      uploadedBy: null,
      createdAt: new Date('2026-12-01T00:00:00Z'),
      updatedAt: new Date('2026-12-01T00:00:00Z'),
    },
  ])
})

describe('services admin screen', () => {
  it('lists the four services and opens the first one', async () => {
    render(await ServicesScreen({ searchParams: {} }))
    const list = screen.getByRole('navigation', { name: 'Servicios' })
    const links = within(list).getAllByRole('link')
    expect(links[0]).toHaveAttribute('aria-current', 'page')
    expect(links[1]).toHaveAttribute('href', '/admin/servicios?servicio=apps')
    expect(screen.getByLabelText('Nombre')).toHaveValue('Web y e-commerce')
    expect(screen.getByRole('link', { name: /Ver página/ })).toHaveAttribute(
      'href',
      'https://navike21.com/servicios/web-y-ecommerce',
    )
  })

  it('opens the service in the address', async () => {
    render(await ServicesScreen({ searchParams: { servicio: 'apps' } }))
    expect(screen.getByLabelText('Nombre')).toHaveValue('Software y apps')
    expect(screen.getByLabelText('Número')).toHaveValue('02')
  })

  it('answers 404 when no service exists', async () => {
    mocks.listServices.mockResolvedValue([])
    await expect(ServicesScreen({ searchParams: {} })).rejects.toThrow(
      'NOT_FOUND',
    )
  })
})

describe('service editor', () => {
  it('edits the card, the key points, the includes and the SEO', async () => {
    const user = userEvent.setup()
    render(await ServicesScreen({ searchParams: { servicio: 'apps' } }))

    await user.clear(screen.getByLabelText('Nombre'))
    await user.type(screen.getByLabelText('Nombre'), 'Apps a medida')
    await user.clear(screen.getByLabelText('Dirección web'))
    await user.type(screen.getByLabelText('Dirección web'), 'APPS')
    await user.click(screen.getAllByRole('button', { name: 'Bajar punto' })[0]!)
    await user.click(
      screen.getAllByRole('button', { name: 'Quitar punto' })[2]!,
    )
    await user.click(screen.getByRole('button', { name: 'Agregar punto' }))
    await user.type(screen.getByLabelText('Punto clave 3'), 'Soporte')
    await user.click(screen.getByRole('button', { name: 'Agregar' }))
    await user.type(screen.getByLabelText('Título'), 'Panel de control')
    await user.type(screen.getByLabelText('Descripción'), 'Todo en un lugar.')
    await user.type(screen.getByLabelText('Qué resolvemos'), 'Orden.')
    await user.clear(screen.getByLabelText('Texto del botón'))
    await user.type(screen.getByLabelText('Texto del botón'), 'Escríbenos')
    await user.type(screen.getByLabelText('Título para buscadores'), 'Apps')
    await user.type(screen.getByLabelText('Descripción para buscadores'), 'SEO')
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    await waitFor(() => expect(mocks.saveServiceAction).toHaveBeenCalled())
    expect(mocks.saveServiceAction.mock.lastCall?.[1]?.get('key')).toBe('apps')
    expect(savedContent()).toMatchObject({
      name: 'Apps a medida',
      slug: 'apps',
      keyPoints: [
        'Tienda con carrito y pagos',
        'Diseño a medida, no plantillas',
        'Soporte',
      ],
      includes: [
        { title: 'Panel de control', description: 'Todo en un lugar.' },
      ],
      ctaLabel: 'Escríbenos',
      seoTitle: 'Apps',
      seoDescription: 'SEO',
    })
  })

  it('chooses, replaces and removes the image', async () => {
    const user = userEvent.setup()
    render(await ServicesScreen({ searchParams: { servicio: 'apps' } }))

    await user.click(screen.getByRole('button', { name: 'Elegir imagen' }))
    await user.click(screen.getByRole('button', { name: 'Usar la foto' }))
    expect(screen.getByText('Texto alternativo: Laptop')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Quitar' }))
    expect(
      screen.getByRole('button', { name: 'Elegir imagen' }),
    ).toBeInTheDocument()
  })

  it('moves and removes includes and shows field errors', async () => {
    mocks.saveServiceAction.mockResolvedValueOnce({
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: { name: 'Nombre: no puede quedar vacío.' },
    })
    const user = userEvent.setup()
    render(await ServicesScreen({ searchParams: {} }))

    await user.click(screen.getAllByRole('button', { name: 'Bajar' })[0]!)
    await user.click(screen.getAllByRole('button', { name: 'Subir' })[0]!)
    await user.click(screen.getAllByRole('button', { name: 'Quitar' })[0]!)
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(
      await screen.findByText('Revisa los campos marcados.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Nombre: no puede quedar vacío.'),
    ).toBeInTheDocument()
    expect(savedContent()).toMatchObject({
      includes: [
        { title: 'Diseño a medida', description: 'Hecho para tu marca.' },
      ],
    })
  })
})
