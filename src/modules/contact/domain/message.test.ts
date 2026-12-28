import {
  initialsOf,
  interestOfServiceKey,
  normalizeInterests,
  parseContactPoint,
  retentionCutoff,
  servicesLabel,
  whatsappNumberOf,
} from './message'

describe('contact message rules', () => {
  it('reads an email in any case and a phone with spaces or a plus sign', () => {
    // Arrange
    const inputs = [' Maria.Rios@Gmail.com ', '+51 987 654 321', '987-654-321']

    // Act
    const points = inputs.map(parseContactPoint)

    // Assert
    expect(points).toEqual([
      { kind: 'email', email: 'maria.rios@gmail.com' },
      { kind: 'phone', phone: '+51987654321' },
      { kind: 'phone', phone: '987654321' },
    ])
  })

  it('refuses text that is neither an email nor a phone', () => {
    // Arrange
    const inputs = ['maria@', 'llámame', '12345', '1234567890123456', '']

    // Act
    const points = inputs.map(parseContactPoint)

    // Assert
    expect(points).toEqual([null, null, null, null, null])
  })

  it('adds the Peru code to a 9-digit mobile for WhatsApp', () => {
    // Arrange
    const phones = ['987654321', '+51987654321', '+34600111222']

    // Act
    const numbers = phones.map(whatsappNumberOf)

    // Assert
    expect(numbers).toEqual(['51987654321', '51987654321', '34600111222'])
  })

  it('takes the initials of the first two names', () => {
    // Arrange
    const name = '  maría   ríos  paz '

    // Act
    const initials = initialsOf(name)

    // Assert
    expect(initials).toBe('MR')
  })
})

describe('message retention', () => {
  it('ends two years after the message arrived, on the same day', () => {
    // Act
    const cutoff = retentionCutoff(new Date('2028-02-29T08:00:00Z'))

    // Assert
    expect(cutoff).toEqual(new Date('2026-03-01T08:00:00Z'))
  })
})

describe('service answers', () => {
  it('keeps the form order, each answer once, and drops unsure next to others', () => {
    // Act
    const mixed = normalizeInterests(['marketing', 'unsure', 'web', 'web'])
    const alone = normalizeInterests(['unsure'])

    // Assert
    expect(mixed).toEqual(['web', 'marketing'])
    expect(alone).toEqual(['unsure'])
  })

  it('matches each service of the site and labels several answers', () => {
    // Act
    const apps = interestOfServiceKey('apps')
    const none = interestOfServiceKey('otro')
    const label = servicesLabel(['web', 'marketing'])

    // Assert
    expect(apps).toBe('software')
    expect(none).toBeUndefined()
    expect(label).toBe('Web y e-commerce, Marketing digital y SEO')
  })
})
