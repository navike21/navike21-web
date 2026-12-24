import { render, screen } from '@testing-library/react'

import { CoverLogo, logoShare } from './CoverLogo'

const logo = {
  url: 'https://store.test/medios/rk-power.svg',
  alt: 'Logo de RK Power',
  width: 632,
  height: 136,
}

describe('CoverLogo', () => {
  it('keeps the share of the cover the logo has in the design', () => {
    // Act
    const rk = logoShare(logo)
    const huge = logoShare({ width: 1900 })

    // Assert
    expect(rk).toBe(32.9)
    expect(huge).toBe(60)
  })

  it('draws the logo sharp over the cover, or nothing without one', () => {
    // Act
    const { container, rerender } = render(<CoverLogo logo={logo} />)
    const image = screen.getByRole('img', { name: 'Logo de RK Power' })
    rerender(<CoverLogo logo={null} />)

    // Assert
    expect(image).toHaveAttribute('src', logo.url)
    expect(image.style.getPropertyValue('--logo-w')).toBe('32.9%')
    expect(container).toBeEmptyDOMElement()
  })
})
