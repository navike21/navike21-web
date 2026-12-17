import { formatLastSignIn, STATUS_LABELS } from './userLabels'

describe('userLabels', () => {
  it('shows "Nunca" when the person never signed in', () => {
    // Arrange
    const date = null

    // Act
    const label = formatLastSignIn(date)

    // Assert
    expect(label).toBe('Nunca')
  })

  it('formats the last sign-in in Lima time', () => {
    // Arrange
    const date = new Date('2026-12-14T16:05:00Z')

    // Act
    const label = formatLastSignIn(date)

    // Assert
    expect(label).toContain('11:05')
  })

  it('maps an invited user to the warning tone', () => {
    // Arrange
    const status = 'invited'

    // Act
    const { tone } = STATUS_LABELS[status]

    // Assert
    expect(tone).toBe('warning')
  })
})
