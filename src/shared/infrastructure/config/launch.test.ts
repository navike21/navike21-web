import { hasLaunched, LAUNCH_AT, modeAtLaunch } from './launch'

const BEFORE = new Date('2027-01-01T04:59:59Z')
const AT = new Date('2027-01-01T05:00:00Z')

describe('launch', () => {
  it('opens at midnight on January 1 in Lima', () => {
    // Arrange
    const launch = LAUNCH_AT

    // Act
    const iso = launch.toISOString()

    // Assert
    expect(iso).toBe('2027-01-01T05:00:00.000Z')
  })

  it.each([
    ['coming_soon', BEFORE, 'coming_soon'],
    ['coming_soon', AT, 'live'],
    ['maintenance', AT, 'maintenance'],
    ['maintenance', BEFORE, 'maintenance'],
    ['live', BEFORE, 'live'],
  ] as const)('turns %s at %s into %s', (mode, now, expected) => {
    // Arrange
    const launchAt = LAUNCH_AT

    // Act
    const result = modeAtLaunch(mode, now, launchAt)

    // Assert
    expect(result).toBe(expected)
  })

  it.each([
    [BEFORE, false],
    [AT, true],
  ])('knows whether %s is after the launch', (now, expected) => {
    // Arrange
    const launchAt = LAUNCH_AT

    // Act
    const launched = hasLaunched(now, launchAt)

    // Assert
    expect(launched).toBe(expected)
  })
})
