import robots from './robots'
import sitemap from './sitemap'

describe('SEO files', () => {
  it('lists the production pages in the sitemap', () => {
    // Arrange
    const build = sitemap

    // Act
    const urls = build().map((entry) => entry.url)

    // Assert
    expect(urls).toEqual([
      'https://navike21.com/',
      'https://navike21.com/politica-de-privacidad',
    ])
  })

  it('points robots.txt to the production sitemap', () => {
    // Arrange
    const build = robots

    // Act
    const file = build()

    // Assert
    expect(file.sitemap).toBe('https://navike21.com/sitemap.xml')
  })

  it('lets Google reach the content manager to read its noindex', () => {
    // Arrange
    const build = robots

    // Act
    const file = build()

    // Assert
    expect(file.rules).toEqual({ userAgent: '*', allow: '/' })
  })

  it('keeps the content manager out of the sitemap', () => {
    // Arrange
    const build = sitemap

    // Act
    const urls = build().map((entry) => entry.url)

    // Assert
    expect(urls.some((url) => url.includes('/admin'))).toBe(false)
  })
})
