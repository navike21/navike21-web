import robots from './robots'
import sitemap from './sitemap'

vi.mock('next/server', () => ({ connection: async () => undefined }))

describe('SEO files', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-25T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('lists the production pages in the sitemap before the launch', async () => {
    // Arrange
    const build = sitemap

    // Act
    const urls = (await build()).map((entry) => entry.url)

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

  it('keeps the content manager out of the sitemap', async () => {
    // Arrange
    const build = sitemap

    // Act
    const urls = (await build()).map((entry) => entry.url)

    // Assert
    expect(urls.some((url) => url.includes('/admin'))).toBe(false)
  })
})
