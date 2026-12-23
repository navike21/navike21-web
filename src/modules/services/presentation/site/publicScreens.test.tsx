import { render, screen } from '@testing-library/react'

import type { Service } from '../../domain/service'
import type { ServiceImage } from '../../domain/servicePorts'
import { buildService } from '../../testFixtures'
import {
  publicServiceMetadata,
  PublicServiceScreen,
} from './PublicServiceScreen'
import { PublicServicesScreen } from './PublicServicesScreen'

const mocks = vi.hoisted(() => ({
  list: vi.fn<() => Promise<readonly Service[]>>(),
  findByIds:
    vi.fn<(ids: readonly string[]) => Promise<readonly ServiceImage[]>>(),
  notFound: vi.fn<() => never>(() => {
    throw new Error('NOT_FOUND')
  }),
}))

vi.mock('next/server', () => ({ connection: async () => undefined }))
vi.mock('@modules/settings', () => ({
  loadPublicSiteSettings: async () => ({
    whatsappLabel: '+51 991 400 860',
    whatsappNumber: '51991400860',
    email: 'contacto@navike21.com',
    city: 'Lima, Perú',
    hoursLines: ['Lunes a viernes, 9:00 a 18:00'],
    hours: null,
    social: [
      {
        network: 'instagram',
        label: 'Instagram',
        href: 'https://www.instagram.com/navike21',
      },
    ],
    seoTitle: 'navike21',
    seoDescription: 'Software.',
    shareImage: null,
    notifyEmail: '',
  }),
}))
vi.mock('next/navigation', () => ({ notFound: mocks.notFound }))
vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <span data-alt={alt} data-src={src} />
  ),
}))
vi.mock('@modules/projects', () => ({
  RelatedProjectSection: ({ category }: { category: string }) => (
    <p>Proyecto relacionado de {category}</p>
  ),
}))
vi.mock('../../composition', () => ({
  getPublicServiceDeps: () => ({
    services: { list: mocks.list },
    images: { findByIds: mocks.findByIds },
  }),
}))

const apps = buildService({
  id: 'service-apps',
  key: 'apps',
  position: 2,
  name: 'Software y apps',
  slug: 'software-y-apps',
  intro: '',
  includes: [],
  imageMediaId: null,
  ctaTarget: 'whatsapp',
  ctaLabel: 'Escríbenos',
  seoTitle: 'Software a medida en Lima | navike21',
})

beforeEach(() => {
  mocks.list.mockResolvedValue([buildService(), apps])
  mocks.findByIds.mockImplementation(async (ids) =>
    ids.map((id) => ({
      id,
      url: `https://s.public.blob.vercel-storage.com/${id}.webp`,
      altText: `Foto ${id}`,
      width: 1600,
      height: 1000,
    })),
  )
})

describe('public services list', () => {
  it('shows the four services with their key points and links', async () => {
    render(await PublicServicesScreen())
    expect(
      screen.getByRole('heading', { level: 2, name: 'Web y e-commerce' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Tienda con carrito y pagos')).toHaveLength(2)
    const links = screen.getAllByRole('link', { name: /Ver servicio/ })
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/servicios/web-y-ecommerce',
      '/servicios/software-y-apps',
    ])
  })
})

describe('public service detail', () => {
  it('shows the problem, what it includes and the related project', async () => {
    render(await PublicServiceScreen({ slug: 'web-y-ecommerce' }))
    expect(screen.getByText('Servicio 01')).toBeInTheDocument()
    expect(
      screen.getByText(/convierte visitas en clientes/),
    ).toBeInTheDocument()
    expect(screen.getByText('Tienda en línea')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Cotiza tu web/ })).toHaveAttribute(
      'href',
      '#conversemos',
    )
    expect(screen.getByText('Proyecto relacionado de web')).toBeInTheDocument()
  })

  it('hides empty parts and sends the button to WhatsApp', async () => {
    render(await PublicServiceScreen({ slug: 'software-y-apps' }))
    expect(screen.queryByText('Qué resolvemos')).not.toBeInTheDocument()
    expect(screen.queryByText('Qué incluye')).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Escríbenos/ }).getAttribute('href'),
    ).toMatch(/^https:\/\/wa\.me\//)
  })

  it('answers 404 for an unknown address', async () => {
    await expect(PublicServiceScreen({ slug: 'otro' })).rejects.toThrow(
      'NOT_FOUND',
    )
  })

  it('uses the SEO title as is when there is one', async () => {
    const web = await publicServiceMetadata('web-y-ecommerce')
    const appsMeta = await publicServiceMetadata('software-y-apps')
    expect(web.title).toBe('Web y e-commerce')
    expect(appsMeta.title).toEqual({
      absolute: 'Software a medida en Lima | navike21',
    })
    expect(appsMeta.alternates?.canonical).toBe('/servicios/software-y-apps')
  })
})
