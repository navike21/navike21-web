import type { FormState } from '@shared/ui'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { ChangePasswordForm } from './ChangePasswordForm'
import { NewPasswordForm } from './NewPasswordForm'
import { PasswordResetRequestForm } from './PasswordResetRequestForm'

const actions = vi.hoisted(() => ({
  requestPasswordResetAction: vi.fn<() => Promise<FormState>>(async () => ({
    status: 'success',
    message: 'Si el correo tiene una cuenta activa, te llegará un enlace.',
  })),
  completeAccountTokenAction: vi.fn<() => Promise<FormState>>(async () => ({
    status: 'idle',
  })),
  changePasswordAction: vi.fn<() => Promise<FormState>>(async () => ({
    status: 'error',
    fieldErrors: { confirmation: 'Las contraseñas no coinciden.' },
  })),
}))

vi.mock('./authActions', () => actions)

describe('account forms', () => {
  it('replaces the reset form with the confirmation once sent', async () => {
    // Arrange
    render(<PasswordResetRequestForm />)

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Enviar enlace' }))

    // Assert
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Si el correo tiene una cuenta activa',
    )
  })

  it('sends the token and its purpose with the new password', () => {
    // Arrange
    const { container } = render(
      <NewPasswordForm
        token="abc"
        purpose="invitation"
        submitLabel="Crear cuenta"
      />,
    )

    // Act
    const purpose = container.querySelector('input[name="purpose"]')

    // Assert
    expect(purpose).toHaveValue('invitation')
    expect(
      screen.getByRole('button', { name: 'Crear cuenta' }),
    ).toBeInTheDocument()
  })

  it('shows field errors next to the matching field', async () => {
    // Arrange
    render(<ChangePasswordForm />)

    // Act
    await userEvent.click(
      screen.getByRole('button', { name: 'Cambiar contraseña' }),
    )

    // Assert
    expect(
      await screen.findByText('Las contraseñas no coinciden.'),
    ).toBeInTheDocument()
  })
})
