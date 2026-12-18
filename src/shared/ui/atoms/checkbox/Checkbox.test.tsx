import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('is a real checkbox named by its text', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Checkbox name="home">Mostrar en Inicio</Checkbox>)
    const box = screen.getByRole('checkbox', { name: 'Mostrar en Inicio' })

    // Act
    await user.click(screen.getByText('Mostrar en Inicio'))

    // Assert
    expect(box).toBeChecked()
    expect(box).toHaveAttribute('name', 'home')
  })

  it('shows the mixed state and keeps a given id', () => {
    // Arrange
    const { rerender } = render(
      <Checkbox id="all" indeterminate aria-label="Elegir todas" />,
    )
    const box = screen.getByRole('checkbox', { name: 'Elegir todas' })

    // Act
    const mixedBefore = box instanceof HTMLInputElement && box.indeterminate
    rerender(<Checkbox id="all" aria-label="Elegir todas" />)

    // Assert
    expect(mixedBefore).toBe(true)
    expect(box instanceof HTMLInputElement && box.indeterminate).toBe(false)
    expect(box).toHaveAttribute('id', 'all')
  })

  it('does not change when disabled', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Checkbox disabled>Mostrar en Inicio</Checkbox>)

    // Act
    await user.click(screen.getByText('Mostrar en Inicio'))

    // Assert
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })
})
