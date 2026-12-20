import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { IconButton } from './IconButton'

describe('IconButton', () => {
  it('uses the label as its accessible name and tooltip', () => {
    // Arrange
    render(
      <IconButton label="Cerrar">
        <svg />
      </IconButton>,
    )

    // Act
    const button = screen.getByRole('button', { name: 'Cerrar' })

    // Assert
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('title', 'Cerrar')
  })

  it('keeps a custom title and applies the variant and size', () => {
    // Arrange
    render(
      <IconButton
        label="Destacar"
        title="Publica el proyecto para destacarlo"
        variant="overlay"
        size="lg"
      >
        <svg />
      </IconButton>,
    )

    // Act
    const button = screen.getByRole('button', { name: 'Destacar' })

    // Assert
    expect(button).toHaveAttribute(
      'title',
      'Publica el proyecto para destacarlo',
    )
    expect(button).toHaveClass('bg-surface-overlay', 'size-9')
  })

  it('calls onClick when clicked', async () => {
    // Arrange
    const onClick = vi.fn<() => void>()
    render(
      <IconButton label="Quitar" variant="danger" onClick={onClick}>
        <svg />
      </IconButton>,
    )

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Quitar' }))

    // Assert
    expect(onClick).toHaveBeenCalledOnce()
  })
})
