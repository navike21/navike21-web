import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Button } from './Button'

describe('Button', () => {
  it('renders a button with type button by default', () => {
    // Arrange
    render(<Button>Guardar</Button>)

    // Act
    const button = screen.getByRole('button', { name: 'Guardar' })

    // Assert
    expect(button).toHaveAttribute('type', 'button')
  })

  it('calls onClick when clicked', async () => {
    // Arrange
    const onClick = vi.fn<() => void>()
    render(<Button onClick={onClick}>Guardar</Button>)

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    // Assert
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('does not call onClick when disabled', async () => {
    // Arrange
    const onClick = vi.fn<() => void>()
    render(
      <Button onClick={onClick} disabled>
        Guardar
      </Button>,
    )

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    // Assert
    expect(onClick).not.toHaveBeenCalled()
  })

  it('keeps extra class names next to the variant classes', () => {
    // Arrange
    render(
      <Button variant="secondary" className="w-full">
        Cancelar
      </Button>,
    )

    // Act
    const button = screen.getByRole('button', { name: 'Cancelar' })

    // Assert
    expect(button).toHaveClass('border', 'w-full')
  })
})
