import { SPOT, spotVideoJsonLd } from './spot'

describe('spotVideoJsonLd', () => {
  it('gives Google every field it needs to list the spot as a video', () => {
    // Arrange
    const site = new URL('https://navike21.com')

    // Act
    const data = spotVideoJsonLd(site)

    // Assert
    expect(data).toMatchObject({
      '@type': 'VideoObject',
      name: 'navike21 en 20 segundos',
      thumbnailUrl: ['https://navike21.com/video/navike21-spot-20s.jpg'],
      uploadDate: '2027-01-01T00:00:00-05:00',
      duration: 'PT20S',
      contentUrl: 'https://navike21.com/video/navike21-spot-20s.mp4',
    })
    expect(data.description).toContain('generadas con IA')
    expect(SPOT.path).toBe('/spot')
  })
})
