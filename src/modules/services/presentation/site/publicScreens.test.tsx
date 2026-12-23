import { render, screen, within } from '@testing-library/react'

import type { Service } from '../../domain/service'
import type { ServiceImage } from '../../domain/servicePorts'
import { buildService } from '../../testFixtures'
import { HomeServicesSection } from './HomeServicesSection'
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
    const photos = [...document.querySelectorAll('[data-src]')].map((photo) =>
      photo.getAttribute('data-src'),
    )
    expect(photos).toHaveLength(2)
    expect(photos[0]).toContain('blob.vercel-storage.com')
    expect(photos[1]).toContain('software-y-apps')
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
    expect(
      document.querySelector('[data-src]')?.getAttribute('data-src'),
    ).toContain('software-y-apps')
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
    // Without a chosen image, the design photo is still the share image.
    expect(appsMeta.openGraph?.images).toHaveLength(1)
  })
})

describe('Inicio · Servicios', () => {
  it('lays the services out as cards, with the design photo when none is chosen', async () => {
    // Act
    render(
      await HomeServicesSection({
        number: '03',
        title: 'Todo lo que tu negocio necesita para crecer en digital.',
      }),
    )

    // Assert
    expect(screen.getByText('03 — Servicios')).toBeInTheDocument()
    expect(screen.getByText('crecer')).toHaveClass('text-gradient-luminous')
    const cards = within(
      screen.getByRole('list', { name: 'Servicios' }),
    ).getAllByRole('link')
    expect(cards.map((card) => card.getAttribute('href'))).toEqual([
      '/servicios/web-y-ecommerce',
      '/servicios/software-y-apps',
    ])
    expect(
      cards[0]?.querySelector('[data-src]')?.getAttribute('data-src'),
    ).toContain('blob.vercel-storage.com')
    expect(
      cards[1]?.querySelector('[data-src]')?.getAttribute('data-src'),
    ).toContain('software-y-apps')
    expect(
      screen.getByRole('link', { name: /Ver todos los servicios/ }),
    ).toHaveAttribute('href', '/servicios')
  })
})
