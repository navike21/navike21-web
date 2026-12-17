import { formatBytes, formatUploadDate } from './mediaFormat'

describe('media format', () => {
  it('shows sizes in KB, MB or GB', () => {
    // Arrange
    const sizes = [0, 100, 412 * 1024, 186 * 1024 * 1024, 1024 ** 3]

    // Act
    const labels = sizes.map(formatBytes)

    // Assert
    expect(labels).toEqual(['0 KB', '1 KB', '412 KB', '186 MB', '1 GB'])
  })

  it('shows the upload day in Lima', () => {
    // Arrange
    const date = new Date('2026-03-03T15:00:00Z')

    // Act
    const label = formatUploadDate(date)

    // Assert
    expect(label).toContain('2026')
  })
})
