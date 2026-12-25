import { LAUNCH_AT, timeLeftUntil } from './launch'

describe('launch countdown', () => {
  it('opens on January 1, 2027 at midnight in Lima', () => {
    // Arrange
    const expected = '2027-01-01T05:00:00.000Z'

    // Act
    const launch = LAUNCH_AT.toISOString()

    // Assert
    expect(launch).toBe(expected)
  })

  it('splits the time left into days, hours, minutes and seconds', () => {
    // Arrange
    const now = new Date('2027-01-01T05:00:00Z')

    // Act
    const left = timeLeftUntil(new Date('2027-01-02T07:03:04Z'), now)

    // Assert
    expect(left).toEqual({ days: 1, hours: 2, minutes: 3, seconds: 4 })
  })

  it('stays at zero once the date has passed', () => {
    // Arrange
    const now = new Date('2027-03-02T00:00:00Z')

    // Act
    const left = timeLeftUntil(LAUNCH_AT, now)

    // Assert
    expect(left).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  })
})
