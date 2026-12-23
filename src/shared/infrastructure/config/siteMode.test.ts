import { isStatusBypassAllowed, readSiteEnv } from './siteMode'

describe('site mode', () => {
  it.each([
    [{}, 'live'],
    [{ SITE_MODE: ' coming_soon ' }, 'coming_soon'],
    [{ SITE_MODE: 'maintenance' }, 'maintenance'],
    [{ SITE_MODE: 'apagado' }, 'live'],
  ])('reads %j as %s', (source, mode) => {
    // Arrange
    const env = source

    // Act
    const site = readSiteEnv(env)

    // Assert
    expect(site.mode).toBe(mode)
  })

  it.each([
    [undefined, null],
    ['mañana', null],
    ['2026-12-20T02:30:00Z', new Date('2026-12-20T02:30:00Z')],
  ])('reads the return time %j', (value, expected) => {
    // Arrange
    const env = { SITE_MAINTENANCE_UNTIL: value }

    // Act
    const site = readSiteEnv(env)

    // Assert
    expect(site.maintenanceUntil).toEqual(expected)
  })
})

describe('status bypass', () => {
  it.each([
    [{ VERCEL_ENV: 'production' }, false],
    [{ VERCEL_ENV: 'preview' }, true],
    [{ VERCEL_ENV: 'development' }, true],
    [{}, true],
  ])('with %j it is allowed: %s', (source, expected) => {
    // Act
    const allowed = isStatusBypassAllowed(source)

    // Assert
    expect(allowed).toBe(expected)
  })
})
