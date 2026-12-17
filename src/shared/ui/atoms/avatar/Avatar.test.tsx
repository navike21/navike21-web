import { getInitials } from './Avatar'

describe('getInitials', () => {
  it('returns the first letters of the first two names', () => {
    // Arrange
    const name = 'josé iván chaponan'

    // Act
    const initials = getInitials(name)

    // Assert
    expect(initials).toBe('JI')
  })

  it('ignores extra spaces', () => {
    // Arrange
    const name = '  Ana   Rojas '

    // Act
    const initials = getInitials(name)

    // Assert
    expect(initials).toBe('AR')
  })
})
