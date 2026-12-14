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
})
