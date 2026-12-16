import type { User } from '@modules/auth'

import type * as UserUseCases from '../application/userUseCases'
import {
  changeUserRoleAction,
  deactivateUserAction,
  inviteUserAction,
  reactivateUserAction,
  resendInvitationAction,
} from './userActions'

const ADMIN: User = {
  id: 'admin-1',
  email: 'ivan@navike21.com',
  name: 'José Iván',
  role: 'admin',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
}
const TARGET_ID = '1f6f3d2c-1111-4c3d-9a0a-0a1b2c3d4e5f'

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn<(path: string) => void>(),
  requireUserManager: vi.fn<() => Promise<User>>(),
  useCases: {
    inviteUser: vi.fn<UseCases['inviteUser']>(),
    changeUserRole: vi.fn<UseCases['changeUserRole']>(),
    deactivateUser: vi.fn<UseCases['deactivateUser']>(),
    reactivateUser: vi.fn<UseCases['reactivateUser']>(),
    resendInvitation: vi.fn<UseCases['resendInvitation']>(),
  },
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('@modules/auth', () => ({
  requireUserManager: mocks.requireUserManager,
  USER_ROLES: ['admin', 'editor'],
}))
vi.mock('../application/userUseCases', () => mocks.useCases)
vi.mock('../composition', () => ({ getUserDeps: () => ({}) }))

type UseCases = typeof UserUseCases

const IDLE = { status: 'idle' } as const

const formData = (values: Record<string, string>): FormData => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

describe('userActions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.requireUserManager.mockResolvedValue(ADMIN)
  })

  describe('inviteUserAction', () => {
    it('invites the person and confirms the email it went to', async () => {
      // Arrange
      mocks.useCases.inviteUser.mockResolvedValueOnce({
        ok: true,
        value: {
          ...ADMIN,
          id: 'new-1',
          email: 'marco@navike21.com',
          role: 'editor',
          status: 'invited',
        },
      })
      const data = formData({
        name: 'Marco Paz',
        email: 'marco@navike21.com',
        role: 'editor',
      })

      // Act
      const state = await inviteUserAction(IDLE, data)

      // Assert
      expect(state).toEqual({
        status: 'success',
        message:
          'Enviamos la invitación a marco@navike21.com. Vence en 48 horas.',
      })
      expect(mocks.useCases.inviteUser).toHaveBeenCalledWith(
        {},
        {
          actor: ADMIN,
          name: 'Marco Paz',
          email: 'marco@navike21.com',
          role: 'editor',
        },
      )
      expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/usuarios')
    })

    it('returns field errors for an invalid form', async () => {
      // Arrange
      const data = formData({ name: '', email: 'nope', role: 'editor' })

      // Act
      const state = await inviteUserAction(IDLE, data)

      // Assert
      expect(state.fieldErrors).toEqual({
        name: 'Escribe el nombre de la persona.',
        email: 'Escribe un correo válido.',
      })
    })

    it('explains when the email already has an account', async () => {
      // Arrange
      mocks.useCases.inviteUser.mockResolvedValueOnce({
        ok: false,
        error: { code: 'EMAIL_TAKEN' },
      })
      const data = formData({
        name: 'Ana',
        email: 'ana@navike21.com',
        role: 'editor',
      })

      // Act
      const state = await inviteUserAction(IDLE, data)

      // Assert
      expect(state.message).toBe('Ese correo ya tiene una cuenta en el gestor.')
    })
  })

  describe('changeUserRoleAction', () => {
    it('explains the last-admin rule', async () => {
      // Arrange
      mocks.useCases.changeUserRole.mockResolvedValueOnce({
        ok: false,
        error: { code: 'LAST_ADMIN' },
      })
      const data = formData({ userId: TARGET_ID, role: 'editor' })

      // Act
      const state = await changeUserRoleAction(IDLE, data)

      // Assert
      expect(state.message).toBe(
        'Siempre debe quedar al menos un administrador activo.',
      )
    })

    it('ignores a malformed request', async () => {
      // Arrange
      const data = formData({ userId: 'not-a-uuid', role: 'owner' })

      // Act
      const state = await changeUserRoleAction(IDLE, data)

      // Assert
      expect(state).toEqual(IDLE)
      expect(mocks.useCases.changeUserRole).not.toHaveBeenCalled()
    })
  })

  describe('status actions', () => {
    it('deactivates the user', async () => {
      // Arrange
      mocks.useCases.deactivateUser.mockResolvedValueOnce({
        ok: true,
        value: undefined,
      })

      // Act
      const state = await deactivateUserAction(
        IDLE,
        formData({ userId: TARGET_ID }),
      )

      // Assert
      expect(state.message).toBe(
        'Desactivamos la cuenta y cerramos sus sesiones.',
      )
    })

    it('reactivates the user', async () => {
      // Arrange
      mocks.useCases.reactivateUser.mockResolvedValueOnce({
        ok: true,
        value: undefined,
      })

      // Act
      const state = await reactivateUserAction(
        IDLE,
        formData({ userId: TARGET_ID }),
      )

      // Assert
      expect(state.message).toBe('La cuenta vuelve a estar activa.')
    })

    it('reports when the invitation email could not be sent', async () => {
      // Arrange
      mocks.useCases.resendInvitation.mockResolvedValueOnce({
        ok: false,
        error: { code: 'INVITATION_NOT_SENT' },
      })

      // Act
      const state = await resendInvitationAction(
        IDLE,
        formData({ userId: TARGET_ID }),
      )

      // Assert
      expect(state.status).toBe('error')
    })
  })
})
