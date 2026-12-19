import type {
  AccountToken,
  AccountTokenRepository,
  Credentials,
  CredentialsRepository,
  PasswordChangedSender,
  PasswordHasher,
  PasswordResetSender,
  SessionRepository,
  SignInAttempt,
  SignInAttemptRepository,
  TokenService,
} from '../domain/authPorts'
import type { Session } from '../domain/session'
import type { User } from '../domain/user'
import {
  changePassword,
  completeAccountToken,
  issueAccountToken,
  requestPasswordReset,
  revokeSessions,
  signIn,
  signOut,
  validateSession,
  type AuthDeps,
} from './authUseCases'

const NOW = new Date('2026-12-14T12:00:00Z')
const DAY = 86_400_000

const activeUser: User = {
  id: 'user-1',
  email: 'ivan@navike21.com',
  name: 'José Iván',
  role: 'admin',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
}

const activeCredentials: Credentials = {
  userId: 'user-1',
  name: 'José Iván',
  email: 'ivan@navike21.com',
  status: 'active',
  passwordHash: 'hash:secret-password-1',
}

const createDeps = (stored: readonly Credentials[] = [activeCredentials]) => {
  const sessions = new Map<string, Session>()
  const attempts: SignInAttempt[] = []
  const accountTokens = new Map<string, AccountToken & { usedAt?: Date }>()
  let tokenCounter = 0

  const credentials = {
    findByEmail: vi.fn<CredentialsRepository['findByEmail']>(
      async (email) => stored.find((item) => item.email === email) ?? null,
    ),
    findById: vi.fn<CredentialsRepository['findById']>(
      async (userId) => stored.find((item) => item.userId === userId) ?? null,
    ),
    setPassword: vi.fn<CredentialsRepository['setPassword']>(
      async () => undefined,
    ),
    activate: vi.fn<CredentialsRepository['activate']>(async () => undefined),
    recordSignIn: vi.fn<CredentialsRepository['recordSignIn']>(
      async () => undefined,
    ),
  } satisfies CredentialsRepository

  const hasher: PasswordHasher = {
    hash: async (password) => `hash:${password}`,
    verify: async (password, passwordHash) =>
      passwordHash === `hash:${password}`,
  }

  const sessionRepository = {
    create: vi.fn<SessionRepository['create']>(async (session) => {
      sessions.set(session.id, session)
    }),
    findWithUser: vi.fn<SessionRepository['findWithUser']>(async (id) => {
      const session = sessions.get(id)
      return session ? { session, user: activeUser } : null
    }),
    extend: vi.fn<SessionRepository['extend']>(async () => undefined),
    delete: vi.fn<SessionRepository['delete']>(async (id) => {
      sessions.delete(id)
    }),
    deleteForUser: vi.fn<SessionRepository['deleteForUser']>(
      async () => undefined,
    ),
  } satisfies SessionRepository

  const attemptRepository: SignInAttemptRepository = {
    countFailures: async (email, ipHash, since) =>
      attempts.filter(
        (attempt) =>
          attempt.email === email &&
          attempt.ipHash === ipHash &&
          !attempt.succeeded &&
          attempt.at >= since,
      ).length,
    record: async (attempt) => {
      attempts.push(attempt)
    },
  }

  const tokenRepository = {
    create: vi.fn<AccountTokenRepository['create']>(async (token) => {
      accountTokens.set(token.id, token)
    }),
    findUsable: vi.fn<AccountTokenRepository['findUsable']>(
      async (id, purpose, now) => {
        const token = accountTokens.get(id)
        const usable =
          token &&
          token.purpose === purpose &&
          !token.usedAt &&
          token.expiresAt > now
        return usable ? token : null
      },
    ),
    claim: vi.fn<AccountTokenRepository['claim']>(async (id, at) => {
      const token = accountTokens.get(id)
      if (!token || token.usedAt) return false
      accountTokens.set(id, { ...token, usedAt: at })
      return true
    }),
    deleteForUser: vi.fn<AccountTokenRepository['deleteForUser']>(
      async () => undefined,
    ),
  } satisfies AccountTokenRepository

  const tokens: TokenService = {
    generate: () => {
      tokenCounter += 1
      return `token-${tokenCounter}`
    },
    hash: (token) => `hashed:${token}`,
  }

  const resetEmails = {
    send: vi.fn<PasswordResetSender['send']>(async () => true),
  } satisfies PasswordResetSender

  const changedEmails = {
    send: vi.fn<PasswordChangedSender['send']>(async () => true),
  } satisfies PasswordChangedSender

  const deps: AuthDeps = {
    credentials,
    hasher,
    sessions: sessionRepository,
    attempts: attemptRepository,
    accountTokens: tokenRepository,
    tokens,
    resetEmails,
    changedEmails,
    resetUrl: (token) =>
      new URL(`https://navike21.com/admin/nueva-contrasena?token=${token}`),
    clock: () => NOW,
  }

  return {
    deps,
    sessions,
    attempts,
    accountTokens,
    credentials,
    sessionRepository,
    tokenRepository,
    resetEmails,
    changedEmails,
  }
}

const signInInput = {
  email: ' IVAN@navike21.com ',
  password: 'secret-password-1',
  ipHash: 'ip-1',
}

describe('auth use cases', () => {
  describe('signIn', () => {
    it('starts a 30-day session with valid credentials', async () => {
      // Arrange
      const { deps, sessions, credentials } = createDeps()

      // Act
      const result = await signIn(deps, signInInput)

      // Assert
      expect(result).toEqual({
        ok: true,
        value: {
          token: 'token-1',
          expiresAt: new Date(NOW.getTime() + 30 * DAY),
        },
      })
      expect(sessions.get('hashed:token-1')?.userId).toBe('user-1')
      expect(credentials.recordSignIn).toHaveBeenCalledWith('user-1', NOW)
    })

    it('rejects a wrong password and records the failure', async () => {
      // Arrange
      const { deps, attempts } = createDeps()

      // Act
      const result = await signIn(deps, { ...signInInput, password: 'nope' })

      // Assert
      expect(result).toEqual({
        ok: false,
        error: { code: 'INVALID_CREDENTIALS' },
      })
      expect(attempts).toHaveLength(1)
      expect(attempts[0]?.succeeded).toBe(false)
    })

    it('rejects an unknown email with the same error', async () => {
      // Arrange
      const { deps } = createDeps()
      const verify = vi.spyOn(deps.hasher, 'verify')

      // Act
      const result = await signIn(deps, {
        ...signInInput,
        email: 'who@navike21.com',
      })
      await signIn(deps, { ...signInInput, email: 'nadie@navike21.com' })

      // Assert
      expect(result).toEqual({
        ok: false,
        error: { code: 'INVALID_CREDENTIALS' },
      })
      expect(verify).toHaveBeenCalledTimes(2)
      expect(verify.mock.calls[0]?.[1]).toMatch(/^hash:/)
      expect(verify.mock.calls[1]?.[1]).toBe(verify.mock.calls[0]?.[1])
    })

    it('rejects an inactive account even with the right password', async () => {
      // Arrange
      const { deps } = createDeps([
        { ...activeCredentials, status: 'inactive' },
      ])

      // Act
      const result = await signIn(deps, signInInput)

      // Assert
      expect(result).toEqual({
        ok: false,
        error: { code: 'INVALID_CREDENTIALS' },
      })
    })

    it('locks the email and IP after five failures', async () => {
      // Arrange
      const { deps } = createDeps()
      for (let attempt = 0; attempt < 5; attempt += 1) {
        await signIn(deps, { ...signInInput, password: 'nope' })
      }

      // Act
      const result = await signIn(deps, signInInput)

      // Assert
      expect(result).toEqual({
        ok: false,
        error: { code: 'TOO_MANY_ATTEMPTS' },
      })
    })
  })

  describe('validateSession', () => {
    it('returns the user for a fresh session without renewing it', async () => {
      // Arrange
      const { deps, sessions, sessionRepository } = createDeps()
      const expiresAt = new Date(NOW.getTime() + 20 * DAY)
      sessions.set('hashed:abc', {
        id: 'hashed:abc',
        userId: 'user-1',
        expiresAt,
      })

      // Act
      const result = await validateSession(deps, 'abc')

      // Assert
      expect(result).toEqual({ user: activeUser, expiresAt, renewed: false })
      expect(sessionRepository.extend).not.toHaveBeenCalled()
    })

    it('renews a session that expires in less than 15 days', async () => {
      // Arrange
      const { deps, sessions, sessionRepository } = createDeps()
      const expiresAt = new Date(NOW.getTime() + 5 * DAY)
      sessions.set('hashed:abc', {
        id: 'hashed:abc',
        userId: 'user-1',
        expiresAt,
      })

      // Act
      const result = await validateSession(deps, 'abc')

      // Assert
      const renewedUntil = new Date(NOW.getTime() + 30 * DAY)
      expect(result?.renewed).toBe(true)
      expect(sessionRepository.extend).toHaveBeenCalledWith(
        'hashed:abc',
        renewedUntil,
      )
    })

    it('deletes an expired session and returns null', async () => {
      // Arrange
      const { deps, sessions } = createDeps()
      const expiresAt = new Date(NOW.getTime() - 1)
      sessions.set('hashed:abc', {
        id: 'hashed:abc',
        userId: 'user-1',
        expiresAt,
      })

      // Act
      const result = await validateSession(deps, 'abc')

      // Assert
      expect(result).toBeNull()
      expect(sessions.has('hashed:abc')).toBe(false)
    })

    it('returns null for an unknown token', async () => {
      // Arrange
      const { deps } = createDeps()

      // Act
      const result = await validateSession(deps, 'unknown')

      // Assert
      expect(result).toBeNull()
    })
  })

  describe('signOut', () => {
    it('deletes the session of the token', async () => {
      // Arrange
      const { deps, sessionRepository } = createDeps()

      // Act
      await signOut(deps, 'abc')

      // Assert
      expect(sessionRepository.delete).toHaveBeenCalledWith('hashed:abc')
    })
  })

  describe('requestPasswordReset', () => {
    it('emails a one-hour reset link to an active user', async () => {
      // Arrange
      const { deps, resetEmails } = createDeps()

      // Act
      await requestPasswordReset(deps, 'Ivan@navike21.com')

      // Assert
      expect(resetEmails.send).toHaveBeenCalledWith({
        to: 'ivan@navike21.com',
        name: 'José Iván',
        link: new URL(
          'https://navike21.com/admin/nueva-contrasena?token=token-1',
        ),
        expiresAt: new Date(NOW.getTime() + 3_600_000),
      })
    })

    it('sends nothing for an unknown email', async () => {
      // Arrange
      const { deps, resetEmails } = createDeps()

      // Act
      await requestPasswordReset(deps, 'who@navike21.com')

      // Assert
      expect(resetEmails.send).not.toHaveBeenCalled()
    })
  })

  describe('completeAccountToken', () => {
    it('sets the password, activates an invited user and closes sessions', async () => {
      // Arrange
      const { deps, credentials, sessionRepository } = createDeps()
      const issued = await issueAccountToken(deps, 'user-1', 'invitation')

      // Act
      const result = await completeAccountToken(deps, {
        token: issued.token,
        password: 'a-long-new-password',
        purpose: 'invitation',
      })

      // Assert
      expect(result.ok).toBe(true)
      expect(credentials.setPassword).toHaveBeenCalledWith(
        'user-1',
        'hash:a-long-new-password',
      )
      expect(credentials.activate).toHaveBeenCalledWith('user-1')
      expect(sessionRepository.deleteForUser).toHaveBeenCalledWith('user-1')
    })

    it('does not send the password-changed notice for an invitation', async () => {
      // Arrange
      const { deps, changedEmails } = createDeps()
      const issued = await issueAccountToken(deps, 'user-1', 'invitation')

      // Act
      await completeAccountToken(deps, {
        token: issued.token,
        password: 'a-long-new-password',
        purpose: 'invitation',
      })

      // Assert
      expect(changedEmails.send).not.toHaveBeenCalled()
    })

    it('tells the owner by email after a password reset', async () => {
      // Arrange
      const { deps, changedEmails } = createDeps()
      const issued = await issueAccountToken(deps, 'user-1', 'password_reset')

      // Act
      await completeAccountToken(deps, {
        token: issued.token,
        password: 'a-long-new-password',
        purpose: 'password_reset',
      })

      // Assert
      expect(changedEmails.send).toHaveBeenCalledWith({
        to: 'ivan@navike21.com',
        name: 'José Iván',
        changedAt: NOW,
      })
    })

    it('rejects a token used twice', async () => {
      // Arrange
      const { deps } = createDeps()
      const issued = await issueAccountToken(deps, 'user-1', 'password_reset')
      const input = {
        token: issued.token,
        password: 'a-long-new-password',
        purpose: 'password_reset',
      } as const
      await completeAccountToken(deps, input)

      // Act
      const result = await completeAccountToken(deps, input)

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'INVALID_TOKEN' } })
    })

    it('rejects a token issued for another purpose', async () => {
      // Arrange
      const { deps } = createDeps()
      const issued = await issueAccountToken(deps, 'user-1', 'password_reset')

      // Act
      const result = await completeAccountToken(deps, {
        token: issued.token,
        password: 'a-long-new-password',
        purpose: 'invitation',
      })

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'INVALID_TOKEN' } })
    })

    it('rejects a password shorter than 12 characters', async () => {
      // Arrange
      const { deps, tokenRepository } = createDeps()

      // Act
      const result = await completeAccountToken(deps, {
        token: 'any',
        password: 'short',
        purpose: 'password_reset',
      })

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'WEAK_PASSWORD' } })
      expect(tokenRepository.findUsable).not.toHaveBeenCalled()
    })
  })

  describe('changePassword', () => {
    const input = {
      userId: 'user-1',
      currentSessionToken: 'current',
      currentPassword: 'secret-password-1',
      newPassword: 'another-long-password',
    }

    it('updates the password and closes the other sessions', async () => {
      // Arrange
      const { deps, credentials, sessionRepository } = createDeps()

      // Act
      const result = await changePassword(deps, input)

      // Assert
      expect(result.ok).toBe(true)
      expect(credentials.setPassword).toHaveBeenCalledWith(
        'user-1',
        'hash:another-long-password',
      )
      expect(sessionRepository.deleteForUser).toHaveBeenCalledWith(
        'user-1',
        'hashed:current',
      )
    })

    it('tells the owner by email that the password changed', async () => {
      // Arrange
      const { deps, changedEmails } = createDeps()

      // Act
      await changePassword(deps, input)

      // Assert
      expect(changedEmails.send).toHaveBeenCalledWith({
        to: 'ivan@navike21.com',
        name: 'José Iván',
        changedAt: NOW,
      })
    })

    it('rejects a wrong current password', async () => {
      // Arrange
      const { deps, credentials, changedEmails } = createDeps()

      // Act
      const result = await changePassword(deps, {
        ...input,
        currentPassword: 'nope',
      })

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'WRONG_PASSWORD' } })
      expect(credentials.setPassword).not.toHaveBeenCalled()
      expect(changedEmails.send).not.toHaveBeenCalled()
    })

    it('rejects a weak new password', async () => {
      // Arrange
      const { deps } = createDeps()

      // Act
      const result = await changePassword(deps, {
        ...input,
        newPassword: 'short',
      })

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'WEAK_PASSWORD' } })
    })
  })

  describe('revokeSessions', () => {
    it('deletes every session of the user', async () => {
      // Arrange
      const { deps, sessionRepository } = createDeps()

      // Act
      await revokeSessions(deps, 'user-1')

      // Assert
      expect(sessionRepository.deleteForUser).toHaveBeenCalledWith('user-1')
    })
  })
})
