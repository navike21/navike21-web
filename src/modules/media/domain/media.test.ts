import {
  checkImageFile,
  isMediaSort,
  isMediaUsageFilter,
  isSafeSvg,
  MAX_IMAGE_BYTES,
  normalizeAltText,
  svgSize,
} from './media'

describe('media rules', () => {
  it('accepts web images up to 8 MB', () => {
    // Arrange
    const file = { contentType: 'image/avif', sizeBytes: MAX_IMAGE_BYTES }

    // Act
    const result = checkImageFile(file)

    // Assert
    expect(result).toEqual({ ok: true, value: 'image/avif' })
  })

  it('rejects other file types and larger files', () => {
    // Arrange
    const gif = { contentType: 'image/gif', sizeBytes: 10 }
    const huge = { contentType: 'image/png', sizeBytes: MAX_IMAGE_BYTES + 1 }

    // Act
    const results = [checkImageFile(gif), checkImageFile(huge)]

    // Assert
    expect(results).toEqual([
      { ok: false, error: { code: 'UNSUPPORTED_TYPE' } },
      { ok: false, error: { code: 'TOO_LARGE' } },
    ])
  })

  it('cuts alternative text to 160 characters', () => {
    // Arrange
    const long = 'a'.repeat(200)

    // Act
    const normalized = normalizeAltText(long)

    // Assert
    expect(normalized).toHaveLength(160)
  })

  it('recognizes the filter and sort values', () => {
    // Arrange
    const values = ['used', 'size', 'other']

    // Act
    const checks = values.map((value) => [
      isMediaUsageFilter(value),
      isMediaSort(value),
    ])

    // Assert
    expect(checks).toEqual([
      [true, false],
      [false, true],
      [false, false],
    ])
  })
})

describe('isSafeSvg', () => {
  it('accepts shapes, gradients and inner references', () => {
    // Arrange
    const logo =
      '<svg viewBox="0 0 10 10"><defs><linearGradient id="a"/></defs><path fill="url(#a)" d="M0 0"/><use href="#a"/></svg>'

    // Act
    const safe = isSafeSvg(logo)

    // Assert
    expect(safe).toBe(true)
  })

  it.each([
    ['a script', '<svg><script>alert(1)</script></svg>'],
    ['an event handler', '<svg><path onclick="x()"/></svg>'],
    [
      'a link to another file',
      '<svg><image href="https://x.test/a.png"/></svg>',
    ],
    ['an embedded page', '<svg><foreignObject><div/></foreignObject></svg>'],
    ['a style from elsewhere', '<svg><style>@import "x.css";</style></svg>'],
    ['no drawing at all', '<html><body/></html>'],
  ])('refuses %s', (_case, text) => {
    // Act
    const safe = isSafeSvg(text)

    // Assert
    expect(safe).toBe(false)
  })
})

describe('svgSize', () => {
  it('reads the width and height, or else the viewBox', () => {
    // Act
    const sized = svgSize('<svg width="632px" height="136" viewBox="0 0 1 1">')
    const boxed = svgSize('<svg viewBox="0 0 886.6 227.4">')
    const none = svgSize('<svg>')

    // Assert
    expect(sized).toEqual({ width: 632, height: 136 })
    expect(boxed).toEqual({ width: 887, height: 227 })
    expect(none).toBeNull()
  })
})
