import {
  checkImageFile,
  isMediaSort,
  isMediaUsageFilter,
  MAX_IMAGE_BYTES,
  normalizeAltText,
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
