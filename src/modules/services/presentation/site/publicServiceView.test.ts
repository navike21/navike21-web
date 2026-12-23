import { buildService } from '../../testFixtures'
import { splitLastWord, toPublicService } from './publicServiceView'

describe('public service view', () => {
  it('maps a service with its image and falls back for SEO', () => {
    const view = toPublicService(buildService(), [
      {
        id: 'image-1',
        url: 'https://s.public.blob.vercel-storage.com/web.webp',
        altText: 'Laptop',
        width: 1600,
        height: 1000,
      },
    ])
    expect(view.number).toBe('01')
    expect(view.href).toBe('/servicios/web-y-ecommerce')
    expect(view.image?.alt).toBe('Laptop')
    expect(view.seoTitle).toBeNull()
    expect(view.seoDescription).toBe(view.summary)
  })

  it('has no image when the library lost it', () => {
    expect(toPublicService(buildService(), []).image).toBeNull()
  })

  it('splits the last word for the gradient', () => {
    expect(splitLastWord('Web y e-commerce')).toEqual(['Web y ', 'e-commerce'])
    expect(splitLastWord('Marca')).toEqual(['', 'Marca'])
  })
})
