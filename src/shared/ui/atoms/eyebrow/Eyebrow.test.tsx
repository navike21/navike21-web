import { render, screen } from '@testing-library/react'

import { Glow } from '../glow'
import { Eyebrow } from './Eyebrow'

describe('Eyebrow', () => {
  it('uses deep cyan on light backgrounds', () => {
    // Arrange
    render(<Eyebrow tone="light">El resultado</Eyebrow>)

    // Act
    const label = screen.getByText('El resultado')

    // Assert
    expect(label).toHaveClass('text-cyan-700')
  })

  it('draws a decorative glow hidden from screen readers', () => {
    // Arrange
    const { container } = render(<Glow color="violet" className="size-10" />)

    // Act
    const glow = container.firstElementChild

    // Assert
    expect(glow).toHaveAttribute('aria-hidden', 'true')
    expect(glow).toHaveClass('size-10')
  })
})
