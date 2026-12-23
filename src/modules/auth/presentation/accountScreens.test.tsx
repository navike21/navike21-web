import type { FormState } from '@shared/ui'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { EmailChangeScreen } from './EmailChangeScreen'
import { OpenSessionsCard } from './OpenSessionsCard'
import { PROFILE_FORM_ID, ProfileForm } from './ProfileForm'

const actions = vi.hoisted(() => ({
  saveProfileAction: vi.fn<() => Promise<FormState>>(async () => ({
    status: 'success',
    message: 'Guardamos tu perfil.',
  })),
  closeSessionAction: vi.fn<() => Promise<FormState>>(async () => ({
    status: 'error',
    message: 'Esa sesión ya estaba cerrada.',
  })),
  confirmEmailChangeAction: vi.fn<() => Promise<FormState>>(async () => ({
    status: 'success',
    message: 'Listo. Desde ahora entras al gestor con nuevo@navike21.com.',
  })),
}))

vi.mock('./accountActions', () => actions)

describe('account screens', () => {
  it('fills the profile and explains how the email changes', () => {
    // Arrange
    render(
      <ProfileForm
        name="José Iván"
        email="ivan@navike21.com"
        since="Administrador desde el 14 dic 2026"
        pendingEmail={null}
      />,
    )

    // Act
    const email = screen.getByLabelText('Correo')

    // Assert
    expect(screen.getByLabelText('Nombre')).toHaveValue('José Iván')
    expect(email).toHaveValue('ivan@navike21.com')
    expect(email).toHaveAccessibleDescription(
      'Para cambiarlo te enviaremos un enlace de confirmación al correo nuevo.',
    )
    expect(
      screen.getByText('Administrador desde el 14 dic 2026'),
    ).toBeInTheDocument()
  })

  it('shows the email waiting for confirmation and the save result', async () => {
    // Arrange
    render(
      <>
        <ProfileForm
          name="José Iván"
          email="ivan@navike21.com"
          since="Administrador desde el 14 dic 2026"
          pendingEmail="nuevo@navike21.com"
        />
        <button type="submit" form={PROFILE_FORM_ID}>
          Guardar cambios
        </button>
      </>,
    )

    // Act
    await userEvent.click(
      screen.getByRole('button', { name: 'Guardar cambios' }),
    )

    // Assert
    expect(
      screen.getByText(/Esperamos que confirmes nuevo@navike21.com/),
    ).toBeInTheDocument()
    expect(await screen.findByText('Guardamos tu perfil.')).toBeInTheDocument()
  })

  it('marks the session in use and lets the others be closed', async () => {
    // Arrange
    render(
      <OpenSessionsCard
        sessions={[
          {
            id: 'a',
            device: 'Chrome en macOS',
            detail: 'Lima · ahora',
            current: true,
          },
          {
            id: 'b',
            device: 'Safari en iPhone',
            detail: 'Lima · hace 3 días',
            current: false,
          },
        ]}
      />,
    )

    // Act
    await userEvent.click(
      screen.getByRole('button', { name: 'Cerrar sesión en Safari en iPhone' }),
    )

    // Assert
    expect(screen.getByText('Activo')).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Esa sesión ya estaba cerrada.',
    )
  })

  it('asks for a press before confirming the new email', async () => {
    // Arrange
    const { container } = render(<EmailChangeScreen token="abc" />)

    // Act
    await userEvent.click(
      screen.getByRole('button', { name: 'Confirmar correo' }),
    )

    // Assert
    expect(await screen.findByText(/nuevo@navike21.com/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir al gestor' })).toHaveAttribute(
      'href',
      '/admin',
    )
    expect(container.querySelector('input[name="token"]')).toBeNull()
  })
})
