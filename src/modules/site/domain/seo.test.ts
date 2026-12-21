import { organizationJsonLd, serializeJsonLd } from './seo'

describe('seo', () => {
  it('describes the company for Google', () => {
    // Arrange
    const siteUrl = new URL('https://navike21.com')

    // Act
    const data = organizationJsonLd(siteUrl)

    // Assert
    expect(data).toMatchObject({
      '@type': 'Organization',
      name: 'navike21',
      legalName: 'NAVIKE21 E.I.R.L.',
      taxID: '20608133209',
      url: 'https://navike21.com/',
      logo: 'https://navike21.com/apple-icon',
      telephone: '+51991400860',
      address: { addressCountry: 'PE' },
    })
  })

  it('leaves sameAs out while there are no social profiles', () => {
    // Arrange
    const siteUrl = new URL('https://navike21.com')

    // Act
    const data = organizationJsonLd(siteUrl)

    // Assert
    expect(data).not.toHaveProperty('sameAs')
  })

  it('escapes characters that could close the script tag', () => {
    // Arrange
    const data = { name: '</script><script>alert(1)</script>' }

    // Act
    const json = serializeJsonLd(data)

    // Assert
    expect(json).not.toContain('</script>')
    expect(JSON.parse(json)).toEqual(data)
  })
})
