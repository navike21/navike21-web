import type { User } from '@modules/auth'
import type { FormState } from '@shared/ui'
import { render, screen } from '@testing-library/react'

import { InviteUserForm } from './InviteUserForm'
import { UserRoleSelect, UserStatusAction } from './UserRowActions'

const action = vi.hoisted(() =>
  vi.fn<() => Promise<FormState>>(async () => ({ status: 'idle' })),
)

vi.mock('./userActions', () => ({
  changeUserRoleAction: action,
  deactivateUserAction: action,
  reactivateUserAction: action,
  resendInvitationAction: action,
  inviteUserAction: action,
}))

const user: User = {
  id: 'user-2',
  email: 'ana@navike21.com',
  name: 'Ana Rojas',
  role: 'editor',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
}

describe('user row actions', () => {
  it('disables the role select for your own account', () => {
    // Arrange
    render(<UserRoleSelect user={user} isCurrentUser />)

    // Act
    const select = screen.getByLabelText('Rol de Ana Rojas')

    // Assert
    expect(select).toBeDisabled()
  })

  it('offers to resend the invitation to an invited user', () => {
    // Arrange
    render(
      <UserStatusAction
        user={{ ...user, status: 'invited' }}
        isCurrentUser={false}
      />,
    )

    // Act
    const button = screen.getByRole('button', { name: 'Reenviar invitación' })

    // Assert
    expect(button).toBeInTheDocument()
  })

  it('shows no status action for your own account', () => {
    // Arrange
    render(<UserStatusAction user={user} isCurrentUser />)

    // Act
    const buttons = screen.queryAllByRole('button')

    // Assert
    expect(buttons).toHaveLength(0)
  })

  it('renders the invite form with editor as the default role', () => {
    // Arrange
    render(<InviteUserForm />)

    // Act
    const role = screen.getByRole('combobox', { name: 'Rol' })

    // Assert
    expect(role).toHaveTextContent('Editor')
    expect(
      role.closest('form')?.querySelector('input[name="role"]'),
    ).toHaveValue('editor')
  })
})
