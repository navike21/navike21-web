import { ScrollTrigger } from '@shared/ui'
import { render, screen } from '@testing-library/react'

import { FooterMotion, footerRange } from './FooterMotion'

/** Answers every media query as allowed or not. */
const stubMedia = (matches: boolean): void => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
}

const renderFooter = () =>
  render(
    <FooterMotion>
      <span data-footer="line" />
      <p data-footer="item">Servicios</p>
    </FooterMotion>,
  )

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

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

describe('FooterMotion', () => {
  it('hides the rows until the scroll brings them in', () => {
    // Arrange
    stubMedia(true)
    vi.spyOn(ScrollTrigger, 'maxScroll').mockReturnValue(2000)

    // Act
    renderFooter()

    // Assert
    expect(screen.getByText('Servicios').style.opacity).toBe('0.08')
  })

  it('shows the footer as it is on a page too short to scroll', () => {
    // Arrange
    stubMedia(true)
    vi.spyOn(ScrollTrigger, 'maxScroll').mockReturnValue(0)

    // Act
    renderFooter()

    // Assert
    expect(screen.getByText('Servicios').style.opacity).toBe('')
  })
})
