import type { User } from '@modules/auth'

import type {
  AccountAccess,
  InvitationSender,
  UserRepository,
} from '../domain/userPorts'
import {
  changeUserRole,
  deactivateUser,
  inviteUser,
  listUsers,
  reactivateUser,
  resendInvitation,
  type UserDeps,
} from './userUseCases'

const buildUser = (overrides: Partial<User> = {}): User => ({
  id: 'editor-1',
  email: 'ana@navike21.com',
  name: 'Ana Rojas',
  role: 'editor',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
  ...overrides,
})

const admin = buildUser({ id: 'admin-1', name: 'José Iván', role: 'admin' })
const editor = buildUser()
const expiresAt = new Date('2026-12-16T00:00:00Z')

const createDeps = (stored: readonly User[] = [admin, editor]) => {
  const users = {
    findById: vi.fn<UserRepository['findById']>(
      async (id) => stored.find((user) => user.id === id) ?? null,
    ),
    findByEmail: vi.fn<UserRepository['findByEmail']>(
      async (email) => stored.find((user) => user.email === email) ?? null,
    ),
    list: vi.fn<UserRepository['list']>(async () => stored),
    countActiveAdmins: vi.fn<UserRepository['countActiveAdmins']>(
      async () => 1,
    ),
    createInvited: vi.fn<UserRepository['createInvited']>(async (user) =>
      buildUser({ id: 'new-1', status: 'invited', ...user }),
    ),
    updateRole: vi.fn<UserRepository['updateRole']>(async () => undefined),
    updateStatus: vi.fn<UserRepository['updateStatus']>(async () => undefined),
  } satisfies UserRepository
  const access = {
    issueInvitation: vi.fn<AccountAccess['issueInvitation']>(async () => ({
      token: 'invite-token',
      expiresAt,
    })),
    revokeSessions: vi.fn<AccountAccess['revokeSessions']>(
      async () => undefined,
    ),
  } satisfies AccountAccess
  const invitations = {
    send: vi.fn<InvitationSender['send']>(async () => true),
  } satisfies InvitationSender
  const deps: UserDeps = {
    users,
    access,
    invitations,
    invitationUrl: (token) =>
      new URL(`https://navike21.com/admin/invitacion?token=${token}`),
  }
  return { deps, users, access, invitations }
}

describe('user use cases', () => {
  describe('listUsers', () => {
    it('rejects editors', async () => {
      // Arrange
      const { deps } = createDeps()

      // Act
      const result = await listUsers(deps, { actor: editor })

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'FORBIDDEN' } })
    })

    it('returns every user for an admin', async () => {
      // Arrange
      const { deps } = createDeps()

      // Act
      const result = await listUsers(deps, { actor: admin })

      // Assert
      expect(result).toEqual({ ok: true, value: [admin, editor] })
    })
  })

  describe('inviteUser', () => {
    it('creates the invited user with a normalized email and sends the link', async () => {
      // Arrange
      const { deps, users, invitations } = createDeps()

      // Act
      const result = await inviteUser(deps, {
        actor: admin,
        email: '  Marco@Navike21.com ',
        name: ' Marco Paz ',
        role: 'editor',
      })

      // Assert
      expect(result.ok).toBe(true)
      expect(users.createInvited).toHaveBeenCalledWith({
        email: 'marco@navike21.com',
        name: 'Marco Paz',
        role: 'editor',
      })
      expect(invitations.send).toHaveBeenCalledWith({
        to: 'marco@navike21.com',
        name: 'Marco Paz',
        invitedBy: 'José Iván',
        role: 'editor',
        link: new URL(
          'https://navike21.com/admin/invitacion?token=invite-token',
        ),
        expiresAt,
      })
    })

    it('rejects an email that already has an account', async () => {
      // Arrange
      const { deps, users } = createDeps()

      // Act
      const result = await inviteUser(deps, {
        actor: admin,
        email: 'ana@navike21.com',
        name: 'Ana',
        role: 'editor',
      })

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'EMAIL_TAKEN' } })
      expect(users.createInvited).not.toHaveBeenCalled()
    })

    it('reports when the invitation email could not be sent', async () => {
      // Arrange
      const { deps, invitations } = createDeps()
      invitations.send.mockResolvedValueOnce(false)

      // Act
      const result = await inviteUser(deps, {
        actor: admin,
        email: 'marco@navike21.com',
        name: 'Marco',
        role: 'editor',
      })

      // Assert
      expect(result).toEqual({
        ok: false,
        error: { code: 'INVITATION_NOT_SENT' },
      })
    })

    it('rejects editors', async () => {
      // Arrange
      const { deps } = createDeps()

      // Act
      const result = await inviteUser(deps, {
        actor: editor,
        email: 'marco@navike21.com',
        name: 'Marco',
        role: 'editor',
      })

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'FORBIDDEN' } })
    })
  })

  describe('resendInvitation', () => {
    it('sends a new link to an invited user', async () => {
      // Arrange
      const invited = buildUser({ id: 'invited-1', status: 'invited' })
      const { deps, access } = createDeps([admin, invited])

      // Act
      const result = await resendInvitation(deps, {
        actor: admin,
        userId: 'invited-1',
      })

      // Assert
      expect(result.ok).toBe(true)
      expect(access.issueInvitation).toHaveBeenCalledWith('invited-1')
    })

    it('rejects a user who is not invited', async () => {
      // Arrange
      const { deps } = createDeps()

      // Act
      const result = await resendInvitation(deps, {
        actor: admin,
        userId: 'editor-1',
      })

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'NOT_INVITED' } })
    })

    it('rejects an unknown user', async () => {
      // Arrange
      const { deps } = createDeps()

      // Act
      const result = await resendInvitation(deps, {
        actor: admin,
        userId: 'missing',
      })

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'USER_NOT_FOUND' } })
    })
  })

  describe('changeUserRole', () => {
    it('updates the role when the rules allow it', async () => {
      // Arrange
      const { deps, users } = createDeps()

      // Act
      const result = await changeUserRole(deps, {
        actor: admin,
        userId: 'editor-1',
        role: 'admin',
      })

      // Assert
      expect(result.ok).toBe(true)
      expect(users.updateRole).toHaveBeenCalledWith('editor-1', 'admin')
    })

    it('does not update the role when the rules reject it', async () => {
      // Arrange
      const { deps, users } = createDeps()

      // Act
      const result = await changeUserRole(deps, {
        actor: admin,
        userId: 'admin-1',
        role: 'editor',
      })

      // Assert
      expect(result).toEqual({
        ok: false,
        error: { code: 'CANNOT_CHANGE_OWN_ROLE' },
      })
      expect(users.updateRole).not.toHaveBeenCalled()
    })
  })

  describe('deactivateUser', () => {
    it('marks the user inactive and closes their sessions', async () => {
      // Arrange
      const { deps, users, access } = createDeps()

      // Act
      const result = await deactivateUser(deps, {
        actor: admin,
        userId: 'editor-1',
      })

      // Assert
      expect(result.ok).toBe(true)
      expect(users.updateStatus).toHaveBeenCalledWith('editor-1', 'inactive')
      expect(access.revokeSessions).toHaveBeenCalledWith('editor-1')
    })

    it('does not deactivate yourself', async () => {
      // Arrange
      const { deps, access } = createDeps()

      // Act
      const result = await deactivateUser(deps, {
        actor: admin,
        userId: 'admin-1',
      })

      // Assert
      expect(result).toEqual({
        ok: false,
        error: { code: 'CANNOT_DEACTIVATE_SELF' },
      })
      expect(access.revokeSessions).not.toHaveBeenCalled()
    })
  })

  describe('reactivateUser', () => {
    it('marks an inactive user active again', async () => {
      // Arrange
      const inactive = buildUser({ id: 'inactive-1', status: 'inactive' })
      const { deps, users } = createDeps([admin, inactive])

      // Act
      const result = await reactivateUser(deps, {
        actor: admin,
        userId: 'inactive-1',
      })

      // Assert
      expect(result.ok).toBe(true)
      expect(users.updateStatus).toHaveBeenCalledWith('inactive-1', 'active')
    })

    it('leaves an active user as is', async () => {
      // Arrange
      const { deps, users } = createDeps()

      // Act
      await reactivateUser(deps, { actor: admin, userId: 'editor-1' })

      // Assert
      expect(users.updateStatus).not.toHaveBeenCalled()
    })
  })
})
