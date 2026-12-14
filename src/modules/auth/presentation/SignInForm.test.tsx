import type { FormState } from '@shared/ui'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { SignInForm } from './SignInForm'

const signInAction = vi.hoisted(() =>
  vi.fn<() => Promise<FormState>>(async () => ({
    status: 'error',
    message: 'El correo o la contraseña no coinciden.',
  })),
)

vi.mock('./authActions', () => ({ signInAction }))

describe('SignInForm', () => {
  it('renders the email and password fields', () => {
    // Arrange
    render(<SignInForm />)

    // Act
    const email = screen.getByLabelText('Correo')

    // Assert
    expect(email).toHaveAttribute('autocomplete', 'username')
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute(
      'type',
      'password',
    )
  })

  it('keeps the page to return to after signing in', () => {
    // Arrange
    const { container } = render(<SignInForm next="/admin/usuarios" />)

    // Act
    const hidden = container.querySelector('input[name="next"]')

    // Assert
    expect(hidden).toHaveValue('/admin/usuarios')
  })

  it('shows the error returned by the server', async () => {
    // Arrange
    render(<SignInForm />)

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El correo o la contraseña no coinciden.',
    )
  })
})
