import { render, screen } from '@testing-library/react'

import { Spinner } from './Spinner'

describe('Spinner', () => {
  it('is decorative and takes the requested size', () => {
    // Arrange
    render(<Spinner size={20} className="text-status-error" />)

    // Act
    const spinner = screen.getByTestId('spinner')

    // Assert
    expect(spinner).toHaveAttribute('aria-hidden', 'true')
    expect(spinner).toHaveAttribute('width', '20')
    expect(spinner).toHaveClass('animate-spin-fast', 'text-status-error')
  })
})
