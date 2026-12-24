import { footerRange } from './FooterMotion'

describe('footerRange', () => {
  it('runs from when the footer shows to the end of the page', () => {
    // Arrange
    const footerTop = 4000

    // Act
    const range = footerRange(footerTop, 700, 3800)

    // Assert
    expect(range).toEqual({ start: 3300, end: 3800 })
  })

  it('starts at the top when the footer already shows on arrival', () => {
    // Act
    const range = footerRange(500, 700, 400)

    // Assert
    expect(range).toEqual({ start: 0, end: 400 })
  })

  it('gives no scene to a page too short to scroll', () => {
    // Act
    const range = footerRange(500, 700, 60)

    // Assert
    expect(range).toBeUndefined()
  })
})
