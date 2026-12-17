import type { FormState } from '@shared/ui'
import { render, screen } from '@testing-library/react'

import { AccountTokenScreen } from './AccountTokenScreen'

vi.mock('./authActions', () => ({
  completeAccountTokenAction: vi.fn<() => Promise<FormState>>(async () => ({
    status: 'idle',
  })),
}))

describe('AccountTokenScreen', () => {
  it('shows the password form when the link carries a token', () => {
    // Arrange
    const { container } = render(
      <AccountTokenScreen purpose="password_reset" token="abc" />,
    )

    // Act
    const token = container.querySelector('input[name="token"]')

    // Assert
    expect(token).toHaveValue('abc')
    expect(
      screen.getByRole('button', { name: 'Guardar contraseña' }),
    ).toBeInTheDocument()
  })

  it('explains how to get a new invitation when the token is missing', () => {
    // Arrange
    render(<AccountTokenScreen purpose="invitation" token={undefined} />)

    // Act
    const alert = screen.getByText(/reenvíe la invitación/)

    // Assert
    expect(alert).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
