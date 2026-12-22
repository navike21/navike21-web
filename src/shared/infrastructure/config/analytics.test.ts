import { readAnalyticsEnv } from './analytics'

describe('analytics env', () => {
  it.each([
    [
      {
        VERCEL_ENV: 'production',
        NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-ABC123XYZ',
      },
      'G-ABC123XYZ',
    ],
    [
      {
        VERCEL_ENV: 'production',
        NEXT_PUBLIC_GA_MEASUREMENT_ID: ' g-abc123xyz ',
      },
      'G-ABC123XYZ',
    ],
    [
      { VERCEL_ENV: 'preview', NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-QA123XYZ' },
      'G-QA123XYZ',
    ],
    [
      {
        VERCEL_ENV: 'development',
        NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-ABC123XYZ',
      },
      null,
    ],
    [{ NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-ABC123XYZ' }, null],
    [{ VERCEL_ENV: 'production' }, null],
    [
      {
        VERCEL_ENV: 'production',
        NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-1');alert(1)//",
      },
      null,
    ],
    [
      { VERCEL_ENV: 'production', NEXT_PUBLIC_GA_MEASUREMENT_ID: 'UA-12345-1' },
      null,
    ],
  ])('reads %j as %s', (source, expected) => {
    // Arrange
    const env = source

    // Act
    const analytics = readAnalyticsEnv(env)

    // Assert
    expect(analytics.measurementId).toBe(expected)
  })

  it.each([
    [
      {
        VERCEL_ENV: 'production',
        NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-ABC123XYZ',
      },
      true,
    ],
    [{ VERCEL_ENV: 'production' }, false],
    [{ VERCEL_ENV: 'preview' }, true],
    [
      { VERCEL_ENV: 'preview', NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-QA123XYZ' },
      true,
    ],
    [{}, false],
  ])('asks for consent with %j: %s', (source, expected) => {
    // Arrange
    const env = source

    // Act
    const analytics = readAnalyticsEnv(env)

    // Assert
    expect(analytics.askConsent).toBe(expected)
  })
})
