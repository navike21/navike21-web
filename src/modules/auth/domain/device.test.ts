import { describeDevice } from './device'

describe('describeDevice', () => {
  it.each([
    [
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/140.0 Safari/537.36',
      'Chrome en macOS',
    ],
    [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Mobile Safari/604.1',
      'Safari en iPhone',
    ],
    [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0 Safari/537.36 Edg/140.0',
      'Edge en Windows',
    ],
    [
      'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Firefox/140.0',
      'Firefox en Linux',
    ],
    ['curl/8.0', 'Navegador sin identificar'],
    ['Mozilla/5.0 (Android 15) something', 'Android'],
    [null, 'Equipo sin identificar'],
  ])('names %s as %s', (userAgent, expected) => {
    // Arrange
    const input = userAgent

    // Act
    const label = describeDevice(input)

    // Assert
    expect(label).toBe(expected)
  })
})
