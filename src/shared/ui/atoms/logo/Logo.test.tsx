import { render, screen } from '@testing-library/react'

import { Isotype, Logo } from './Logo'

describe('Logo', () => {
  it('is announced as navike21', () => {
    // Arrange
    render(<Logo />)

    // Act
    const logo = screen.getByRole('img', { name: 'navike21' })

    // Assert
    expect(logo).toHaveAttribute('viewBox', '0 0 387 96')
  })

  it('keeps the original proportions for the requested height', () => {
    // Arrange
    render(<Logo height={48} />)

    // Act
    const logo = screen.getByRole('img', { name: 'navike21' })

    // Assert
    expect(logo).toHaveAttribute('width', '193.5')
  })

  it('renders the isotype as decorative', () => {
    // Arrange
    const { container } = render(<Isotype size={24} />)

    // Act
    const svg = container.querySelector('svg')

    // Assert
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('width', '24')
  })
})
