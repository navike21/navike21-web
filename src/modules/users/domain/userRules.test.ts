import type { User } from '@modules/auth'

import { checkDeactivation, checkRoleChange } from './userRules'

const buildUser = (overrides: Partial<User> = {}): User => ({
  id: 'user-1',
  email: 'ana@navike21.com',
  name: 'Ana Rojas',
  role: 'editor',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
  ...overrides,
})

const admin = buildUser({ id: 'admin-1', role: 'admin' })

describe('userRules', () => {
  describe('checkRoleChange', () => {
    it('allows an admin to promote an editor', () => {
      // Arrange
      const check = { actor: admin, target: buildUser(), activeAdminCount: 1 }

      // Act
      const result = checkRoleChange(check, 'admin')

      // Assert
      expect(result.ok).toBe(true)
    })

    it('rejects changing your own role', () => {
      // Arrange
      const check = { actor: admin, target: admin, activeAdminCount: 2 }

      // Act
      const result = checkRoleChange(check, 'editor')

      // Assert
      expect(result).toEqual({
        ok: false,
        error: { code: 'CANNOT_CHANGE_OWN_ROLE' },
      })
    })

    it('rejects demoting the last active admin', () => {
      // Arrange
      const target = buildUser({ id: 'admin-2', role: 'admin' })
      const check = { actor: admin, target, activeAdminCount: 1 }

      // Act
      const result = checkRoleChange(check, 'editor')

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'LAST_ADMIN' } })
    })
  })

  describe('checkDeactivation', () => {
    it('rejects deactivating yourself', () => {
      // Arrange
      const check = { actor: admin, target: admin, activeAdminCount: 2 }

      // Act
      const result = checkDeactivation(check)

      // Assert
      expect(result).toEqual({
        ok: false,
        error: { code: 'CANNOT_DEACTIVATE_SELF' },
      })
    })

    it('rejects deactivating the last active admin', () => {
      // Arrange
      const target = buildUser({ id: 'admin-2', role: 'admin' })
      const check = { actor: admin, target, activeAdminCount: 1 }

      // Act
      const result = checkDeactivation(check)

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'LAST_ADMIN' } })
    })

    it('allows deactivating an editor', () => {
      // Arrange
      const check = { actor: admin, target: buildUser(), activeAdminCount: 1 }

      // Act
      const result = checkDeactivation(check)

      // Assert
      expect(result.ok).toBe(true)
    })
  })
})
