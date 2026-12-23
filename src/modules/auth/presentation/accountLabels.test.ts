import { lastSeenLabel, shortDate } from './accountLabels'

const NOW = new Date('2026-12-23T18:00:00Z')
const MINUTE = 60_000

describe('accountLabels', () => {
  it('writes the join date without dots, by the Lima calendar', () => {
    // Arrange
    const joined = new Date('2026-12-15T03:00:00Z')

    // Act
    const label = shortDate(joined)

    // Assert
    expect(label).toBe('14 dic 2026')
  })

  it.each([
    [2 * MINUTE, 'ahora'],
    [20 * MINUTE, 'hace 20 minutos'],
    [3 * 60 * MINUTE, 'hace 3 horas'],
    [3 * 24 * 60 * MINUTE, 'hace 3 días'],
  ])('says how long ago %i ms was', (elapsed, expected) => {
    // Arrange
    const seen = new Date(NOW.getTime() - elapsed)

    // Act
    const label = lastSeenLabel(seen, NOW)

    // Assert
    expect(label).toBe(expected)
  })
})
