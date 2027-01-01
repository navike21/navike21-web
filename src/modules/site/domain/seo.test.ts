import { organizationJsonLd, serializeJsonLd, SITE_VERIFICATION } from './seo'

const CONTACT = {
  email: 'contacto@navike21.com',
  whatsappNumber: '51991400860',
  social: [],
  hours: null,
} as const

describe('seo', () => {
  it('carries the Meta Business domain verification code', () => {
    // Arrange
    const { other } = SITE_VERIFICATION

    // Act
    const code = other['facebook-domain-verification']

    // Assert
    expect(code).toBe('89i2ekqbzqahqrgem8dibz7dryydhm')
  })

  it('describes the company for Google', () => {
    // Arrange
    const siteUrl = new URL('https://navike21.com')

    // Act
    const data = organizationJsonLd(siteUrl, CONTACT)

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

  it('leaves sameAs and hours out while Ajustes has none', () => {
    // Arrange
    const siteUrl = new URL('https://navike21.com')

    // Act
    const data = organizationJsonLd(siteUrl, CONTACT)

    // Assert
    expect(data).not.toHaveProperty('sameAs')
    expect(data).not.toHaveProperty('openingHoursSpecification')
  })

  it('lists the profiles and the open days saved in Ajustes', () => {
    // Arrange
    const siteUrl = new URL('https://navike21.com')
    const closed = { open: false, from: '09:00', to: '13:00' }

    // Act
    const data = organizationJsonLd(siteUrl, {
      ...CONTACT,
      social: [
        {
          network: 'instagram',
          label: 'Instagram',
          href: 'https://www.instagram.com/navike21',
        },
      ],
      hours: {
        weekdays: { open: true, from: '09:00', to: '18:00' },
        saturday: closed,
        sunday: closed,
      },
    })

    // Assert
    expect(data.sameAs).toEqual(['https://www.instagram.com/navike21'])
    expect(data.openingHoursSpecification).toEqual([
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00',
      },
    ])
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
