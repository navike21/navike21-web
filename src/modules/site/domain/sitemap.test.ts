import { sitemapEntries } from './sitemap'

const hrefs = {
  services: ['/servicios/desarrollo-web'],
  projects: ['/proyectos/tentaciones'],
  blog: ['/blog', '/blog/mide-la-velocidad-de-tu-web'],
}

describe('sitemapEntries', () => {
  it('lists only the countdown and the privacy policy before the launch', () => {
    // Arrange
    const launched = false

    // Act
    const urls = sitemapEntries(launched, hrefs).map((item) => item.url)

    // Assert
    expect(urls).toEqual([
      'https://navike21.com/',
      'https://navike21.com/politica-de-privacidad',
    ])
  })

  it('lists every public page, service, case and blog entry after the launch', () => {
    // Arrange
    const launched = true

    // Act
    const urls = sitemapEntries(launched, hrefs).map((item) => item.url)

    // Assert
    expect(urls).toEqual([
      'https://navike21.com/',
      'https://navike21.com/servicios',
      'https://navike21.com/como-trabajamos',
      'https://navike21.com/proyectos',
      'https://navike21.com/nosotros',
      'https://navike21.com/contacto',
      'https://navike21.com/servicios/desarrollo-web',
      'https://navike21.com/proyectos/tentaciones',
      'https://navike21.com/blog',
      'https://navike21.com/blog/mide-la-velocidad-de-tu-web',
      'https://navike21.com/ya-estamos-en-linea',
      'https://navike21.com/politica-de-privacidad',
    ])
  })
})
