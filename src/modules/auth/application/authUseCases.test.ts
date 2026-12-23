import type {
  AccountToken,
  AccountTokenRepository,
  Credentials,
  CredentialsRepository,
  EmailChangeSender,
  PasswordChangedSender,
  PasswordHasher,
  PasswordResetSender,
  SessionRepository,
  SignInAttempt,
  SignInAttemptRepository,
  TokenService,
} from '../domain/authPorts'
import type { Session, StoredSession } from '../domain/session'
import type { User } from '../domain/user'
import {
  closeOwnSession,
  confirmEmailChange,
  findPendingEmail,
  listOpenSessions,
  updateProfile,
} from './accountUseCases'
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
  const sessions = new Map<string, Session & { createdAt?: Date }>()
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
    setName: vi.fn<CredentialsRepository['setName']>(async () => undefined),
    setEmail: vi.fn<CredentialsRepository['setEmail']>(async () => true),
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
    touch: vi.fn<SessionRepository['touch']>(async () => undefined),
    listForUser: vi.fn<SessionRepository['listForUser']>(async (userId) =>
      [...sessions.values()]
        .filter((session) => session.userId === userId)
        .map((session): StoredSession => ({
          ...session,
          createdAt: session.createdAt ?? NOW,
        })),
    ),
    delete: vi.fn<SessionRepository['delete']>(async (id) => {
      sessions.delete(id)
    }),
    deleteOwn: vi.fn<SessionRepository['deleteOwn']>(async (userId, id) => {
      const owned = sessions.get(id)?.userId === userId
      if (owned) sessions.delete(id)
      return owned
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
    findPending: vi.fn<AccountTokenRepository['findPending']>(
      async (userId, purpose) =>
        [...accountTokens.values()].find(
          (token) =>
            token.userId === userId &&
            token.purpose === purpose &&
            !token.usedAt,
        ) ?? null,
    ),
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

  const emailChanges = {
    sendConfirmation: vi.fn<EmailChangeSender['sendConfirmation']>(
      async () => true,
    ),
    sendNotice: vi.fn<EmailChangeSender['sendNotice']>(async () => true),
  } satisfies EmailChangeSender

  const deps: AuthDeps = {
    credentials,
    hasher,
    sessions: sessionRepository,
    attempts: attemptRepository,
    accountTokens: tokenRepository,
    tokens,
    resetEmails,
    changedEmails,
    emailChanges,
    resetUrl: (token) =>
      new URL(`https://navike21.com/admin/nueva-contrasena?token=${token}`),
    confirmEmailUrl: (token) =>
      new URL(`https://navike21.com/admin/confirmar-correo/${token}`),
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
    emailChanges,
  }
}

const signInInput = {
  email: ' IVAN@navike21.com ',
  password: 'secret-password-1',
  ipHash: 'ip-1',
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/140.0',
  city: 'Lima',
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
        lastSeenAt: NOW,
        userAgent: null,
        city: null,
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
        lastSeenAt: NOW,
        userAgent: null,
        city: null,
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
        lastSeenAt: NOW,
        userAgent: null,
        city: null,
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

  describe('sessions', () => {
    it('keeps where the session started and touches it after an hour', async () => {
      // Arrange
      const { deps, sessions, sessionRepository } = createDeps()
      await signIn(deps, signInInput)
      const started = sessions.get('hashed:token-1')
      sessions.set('hashed:token-1', {
        ...started!,
        lastSeenAt: new Date(NOW.getTime() - 2 * 3_600_000),
      })

      // Act
      await validateSession(deps, 'token-1')

      // Assert
      expect(started).toMatchObject({ city: 'Lima', lastSeenAt: NOW })
      expect(sessionRepository.touch).toHaveBeenCalledWith(
        'hashed:token-1',
        NOW,
      )
    })

    it('lists the session in use first and names each device', async () => {
      // Arrange
      const { deps, sessions } = createDeps()
      sessions.set('hashed:old', {
        id: 'hashed:old',
        userId: 'user-1',
        expiresAt: new Date(NOW.getTime() + DAY),
        lastSeenAt: null,
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Safari/604.1',
        city: null,
        createdAt: new Date(NOW.getTime() - 3 * DAY),
      })
      await signIn(deps, signInInput)

      // Act
      const open = await listOpenSessions(deps, 'user-1', 'token-1')

      // Assert
      expect(open.map((session) => [session.device, session.current])).toEqual([
        ['Chrome en macOS', true],
        ['Safari en iPhone', false],
      ])
      expect(open[1]?.lastSeenAt).toEqual(new Date(NOW.getTime() - 3 * DAY))
    })

    it('closes another own session but never the one in use', async () => {
      // Arrange
      const { deps, sessions } = createDeps()
      await signIn(deps, signInInput)
      await signIn(deps, signInInput)

      // Act
      const current = await closeOwnSession(deps, {
        userId: 'user-1',
        sessionId: 'hashed:token-1',
        currentToken: 'token-1',
      })
      const other = await closeOwnSession(deps, {
        userId: 'user-1',
        sessionId: 'hashed:token-2',
        currentToken: 'token-1',
      })
      const foreign = await closeOwnSession(deps, {
        userId: 'user-2',
        sessionId: 'hashed:token-1',
        currentToken: undefined,
      })

      // Assert
      expect(current).toEqual({
        ok: false,
        error: { code: 'SESSION_NOT_FOUND' },
      })
      expect(other).toEqual({ ok: true, value: undefined })
      expect(foreign.ok).toBe(false)
      expect([...sessions.keys()]).toEqual(['hashed:token-1'])
    })
  })

  describe('profile', () => {
    it('saves a new name and keeps the same email', async () => {
      // Arrange
      const { deps, credentials, emailChanges } = createDeps()

      // Act
      const result = await updateProfile(deps, {
        userId: 'user-1',
        name: '  Iván Chaponan ',
        email: 'IVAN@navike21.com',
      })

      // Assert
      expect(result).toEqual({ ok: true, value: { pendingEmail: null } })
      expect(credentials.setName).toHaveBeenCalledWith(
        'user-1',
        'Iván Chaponan',
      )
      expect(emailChanges.sendConfirmation).not.toHaveBeenCalled()
    })

    it('sends a link to a new email instead of changing it', async () => {
      // Arrange
      const { deps, credentials, emailChanges } = createDeps()

      // Act
      const result = await updateProfile(deps, {
        userId: 'user-1',
        name: 'José Iván',
        email: 'nuevo@navike21.com',
      })

      // Assert
      expect(result).toEqual({
        ok: true,
        value: { pendingEmail: 'nuevo@navike21.com' },
      })
      expect(credentials.setName).not.toHaveBeenCalled()
      expect(credentials.setEmail).not.toHaveBeenCalled()
      expect(emailChanges.sendConfirmation).toHaveBeenCalledWith({
        to: 'nuevo@navike21.com',
        name: 'José Iván',
        link: new URL('https://navike21.com/admin/confirmar-correo/token-1'),
        expiresAt: new Date(NOW.getTime() + DAY),
      })
      expect(await findPendingEmail(deps, 'user-1')).toBe('nuevo@navike21.com')
    })

    it('rejects an email that another account uses', async () => {
      // Arrange
      const { deps } = createDeps([
        activeCredentials,
        { ...activeCredentials, userId: 'user-2', email: 'otra@navike21.com' },
      ])

      // Act
      const result = await updateProfile(deps, {
        userId: 'user-1',
        name: 'José Iván',
        email: 'otra@navike21.com',
      })

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'EMAIL_TAKEN' } })
    })

    it('reports an account that no longer exists', async () => {
      // Arrange
      const { deps } = createDeps([])

      // Act
      const result = await updateProfile(deps, {
        userId: 'user-1',
        name: 'José Iván',
        email: 'ivan@navike21.com',
      })

      // Assert
      expect(result.ok).toBe(false)
    })
  })

  describe('confirmEmailChange', () => {
    it('moves the account to the new email once and tells the old one', async () => {
      // Arrange
      const { deps, credentials, emailChanges } = createDeps()
      await updateProfile(deps, {
        userId: 'user-1',
        name: 'José Iván',
        email: 'nuevo@navike21.com',
      })

      // Act
      const first = await confirmEmailChange(deps, 'token-1')
      const second = await confirmEmailChange(deps, 'token-1')

      // Assert
      expect(first).toEqual({ ok: true, value: 'nuevo@navike21.com' })
      expect(second).toEqual({ ok: false, error: { code: 'INVALID_TOKEN' } })
      expect(credentials.setEmail).toHaveBeenCalledWith(
        'user-1',
        'nuevo@navike21.com',
      )
      expect(emailChanges.sendNotice).toHaveBeenCalledWith({
        to: 'ivan@navike21.com',
        name: 'José Iván',
        newEmail: 'nuevo@navike21.com',
        changedAt: NOW,
      })
    })

    it('does not move it when the address was taken meanwhile', async () => {
      // Arrange
      const { deps, credentials, emailChanges } = createDeps()
      await updateProfile(deps, {
        userId: 'user-1',
        name: 'José Iván',
        email: 'nuevo@navike21.com',
      })
      credentials.setEmail.mockResolvedValueOnce(false)

      // Act
      const result = await confirmEmailChange(deps, 'token-1')

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'EMAIL_TAKEN' } })
      expect(emailChanges.sendNotice).not.toHaveBeenCalled()
    })

    it('ignores a password link used as an email link', async () => {
      // Arrange
      const { deps } = createDeps()
      await issueAccountToken(deps, 'user-1', 'password_reset')

      // Act
      const result = await confirmEmailChange(deps, 'token-1')

      // Assert
      expect(result).toEqual({ ok: false, error: { code: 'INVALID_TOKEN' } })
    })
  })
})
