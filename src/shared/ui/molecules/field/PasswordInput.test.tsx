import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { PasswordInput } from './PasswordInput'

describe('PasswordInput', () => {
  it('hides the password by default', () => {
    // Arrange
    render(<PasswordInput aria-label="Contraseña" />)

    // Act
    const input = screen.getByLabelText('Contraseña')

    // Assert
    expect(input).toHaveAttribute('type', 'password')
  })

  it('shows the password when the toggle is pressed', async () => {
    // Arrange
    render(<PasswordInput aria-label="Contraseña" />)

    // Act
    await userEvent.click(
      screen.getByRole('button', { name: 'Mostrar contraseña' }),
    )

    // Assert
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'text')
  })
})
