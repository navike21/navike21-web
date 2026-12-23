import type { Service, ServiceContent } from './domain/service'

export const WEB_CONTENT: ServiceContent = {
  name: 'Web y e-commerce',
  slug: 'web-y-ecommerce',
  summary: 'Sitios y tiendas rápidas que explican lo que haces y venden.',
  keyPoints: [
    'Diseño a medida, no plantillas',
    'Tienda con carrito y pagos',
    'Lista para Google desde el primer día',
  ],
  intro:
    'Una web rápida que explica lo que haces y convierte visitas en clientes.',
  includes: [
    { title: 'Diseño a medida', description: 'Hecho para tu marca.' },
    { title: 'Tienda en línea', description: '' },
  ],
  ctaLabel: 'Cotiza tu web',
  ctaTarget: 'contact',
  imageMediaId: 'image-1',
  seoTitle: '',
  seoDescription: '',
}

export const buildService = (overrides: Partial<Service> = {}): Service => ({
  ...WEB_CONTENT,
  id: 'service-web',
  key: 'web',
  position: 1,
  updatedAt: new Date('2026-12-20T15:00:00Z'),
  ...overrides,
})
