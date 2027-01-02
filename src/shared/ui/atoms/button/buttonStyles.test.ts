import { buttonStyles } from './buttonStyles'

describe('buttonStyles', () => {
  it('returns the primary medium classes by default', () => {
    // Arrange
    const options = undefined

    // Act
    const classes = buttonStyles(options)

    // Assert
    expect(classes).toContain('bg-gradient-button')
    expect(classes).toContain('h-10')
  })

  it('returns the ghost large classes when requested', () => {
    // Arrange
    const options = { variant: 'ghost', size: 'lg' } as const

    // Act
    const classes = buttonStyles(options)

    // Assert
    expect(classes).toContain('text-content-secondary')
    expect(classes).toContain('h-14')
  })

  it('returns the danger small classes when requested', () => {
    // Arrange
    const options = { variant: 'danger', size: 'sm' } as const

    // Act
    const classes = buttonStyles(options)

    // Assert
    expect(classes).toContain('bg-status-error-soft')
    expect(classes).toContain('h-9')
  })

  it('keeps the secondary border visible, with no transparent border over it', () => {
    // Arrange
    const options = { variant: 'secondary' } as const

    // Act
    const classes = buttonStyles(options).split(' ')

    // Assert
    expect(classes).toContain('border-line-strong')
    expect(classes).not.toContain('border-transparent')
  })

  it('draws the keyboard focus inside the button', () => {
    // Arrange
    const options = { variant: 'secondary' } as const

    // Act
    const classes = buttonStyles(options)

    // Assert
    expect(classes).toContain('focus-visible:-outline-offset-2')
    expect(classes).not.toMatch(/(^|\s)shadow-/)
  })
})
