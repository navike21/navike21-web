import { chipStyles } from './chipStyles'

describe('chipStyles', () => {
  it('fills the selected chip with the button gradient', () => {
    // Arrange
    const options = { selected: true }

    // Act
    const selected = chipStyles(options)
    const idle = chipStyles()

    // Assert
    expect(selected).toContain('bg-gradient-button')
    expect(idle).not.toContain('bg-gradient-button')
    expect(idle).toContain('border-white/22')
  })
})
