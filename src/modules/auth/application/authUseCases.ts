import {
  addMilliseconds,
  err,
  ok,
  type Clock,
  type Result,
} from '@shared/domain'

import type { AuthError } from '../domain/authErrors'
import {
  ACCOUNT_TOKEN_TTL_MS,
  MAX_FAILED_SIGN_INS,
  SESSION_TTL_MS,
  SIGN_IN_LOCK_WINDOW_MS,
  type AccountTokenPurpose,
  type PasswordTokenPurpose,
} from '../domain/authPolicy'
import type {
  AccountTokenRepository,
  CredentialsRepository,
  EmailChangeSender,
  PasswordChangedSender,
  PasswordHasher,
  PasswordResetSender,
  SessionRepository,
  SignInAttemptRepository,
  TokenService,
} from '../domain/authPorts'
import { checkPasswordStrength } from '../domain/password'
import {
  isSessionExpired,
  shouldRenewSession,
  shouldTouchSession,
  type SessionOrigin,
  type SessionWithUser,
} from '../domain/session'
import { normalizeEmail, type User } from '../domain/user'

export type AuthDeps = {
  readonly credentials: CredentialsRepository
  readonly hasher: PasswordHasher
  readonly sessions: SessionRepository
  readonly attempts: SignInAttemptRepository
  readonly accountTokens: AccountTokenRepository
  readonly tokens: TokenService
  readonly resetEmails: PasswordResetSender
  readonly changedEmails: PasswordChangedSender
  readonly emailChanges: EmailChangeSender
  readonly resetUrl: (token: string) => URL
  readonly confirmEmailUrl: (token: string) => URL
  readonly clock: Clock
}

export type IssuedSession = {
  readonly token: string
  readonly expiresAt: Date
}

/*
 * A hash of a random value, made once per hasher and checked against unknown
 * or blocked emails, so every sign-in costs the same time. Built at runtime
 * so no hash lives in the source code.
 */
const decoyHashes = new WeakMap<PasswordHasher, Promise<string>>()

const decoyHash = (
  deps: Pick<AuthDeps, 'hasher' | 'tokens'>,
): Promise<string> => {
  const known = decoyHashes.get(deps.hasher)
  if (known) return known
  const created = deps.hasher.hash(deps.tokens.generate())
  decoyHashes.set(deps.hasher, created)
  return created
}

const startSession = async (
  deps: Pick<AuthDeps, 'sessions' | 'tokens' | 'clock'>,
  userId: string,
  origin: SessionOrigin,
): Promise<IssuedSession> => {
  const token = deps.tokens.generate()
  const now = deps.clock()
  const expiresAt = addMilliseconds(now, SESSION_TTL_MS)
  await deps.sessions.create({
    id: deps.tokens.hash(token),
    userId,
    expiresAt,
    userAgent: origin.userAgent,
    city: origin.city,
    lastSeenAt: now,
  })
  return { token, expiresAt }
}

export type SignInInput = SessionOrigin & {
  readonly email: string
  readonly password: string
  readonly ipHash: string
}

export const signIn = async (
  deps: AuthDeps,
  input: SignInInput,
): Promise<Result<IssuedSession, AuthError>> => {
  const email = normalizeEmail(input.email)
  const now = deps.clock()
  const since = addMilliseconds(now, -SIGN_IN_LOCK_WINDOW_MS)
  const failures = await deps.attempts.countFailures(email, input.ipHash, since)
  if (failures >= MAX_FAILED_SIGN_INS) return err({ code: 'TOO_MANY_ATTEMPTS' })

  const credentials = await deps.credentials.findByEmail(email)
  const canSignIn = credentials?.status === 'active'
  const passwordMatches = await deps.hasher.verify(
    input.password,
    (canSignIn && credentials.passwordHash) || (await decoyHash(deps)),
  )
  const succeeded = Boolean(
    canSignIn && credentials.passwordHash && passwordMatches,
  )
  await deps.attempts.record({
    email,
    ipHash: input.ipHash,
    succeeded,
    at: now,
  })
  if (!succeeded || !credentials) return err({ code: 'INVALID_CREDENTIALS' })

  await deps.credentials.recordSignIn(credentials.userId, now)
  return ok(
    await startSession(deps, credentials.userId, {
      userAgent: input.userAgent,
      city: input.city,
    }),
  )
}

export type ValidatedSession = {
  readonly user: User
  readonly expiresAt: Date
  readonly renewed: boolean
}

const isUsable = (found: SessionWithUser, now: Date): boolean =>
  !isSessionExpired(found.session, now) && found.user.status === 'active'

export const validateSession = async (
  deps: Pick<AuthDeps, 'sessions' | 'tokens' | 'clock'>,
  token: string,
): Promise<ValidatedSession | null> => {
  const sessionId = deps.tokens.hash(token)
  const found = await deps.sessions.findWithUser(sessionId)
  if (!found) return null

  const now = deps.clock()
  if (!isUsable(found, now)) {
    await deps.sessions.delete(sessionId)
    return null
  }
  if (shouldTouchSession(found.session, now)) {
    await deps.sessions.touch(sessionId, now)
  }
  if (!shouldRenewSession(found.session, now)) {
    return {
      user: found.user,
      expiresAt: found.session.expiresAt,
      renewed: false,
    }
  }
  const expiresAt = addMilliseconds(now, SESSION_TTL_MS)
  await deps.sessions.extend(sessionId, expiresAt)
  return { user: found.user, expiresAt, renewed: true }
}

export const signOut = async (
  deps: Pick<AuthDeps, 'sessions' | 'tokens'>,
  token: string,
): Promise<void> => {
  await deps.sessions.delete(deps.tokens.hash(token))
}

export const issueAccountToken = async (
  deps: Pick<AuthDeps, 'accountTokens' | 'tokens' | 'clock'>,
  userId: string,
  purpose: AccountTokenPurpose,
  newEmail: string | null = null,
): Promise<IssuedSession> => {
  const token = deps.tokens.generate()
  const expiresAt = addMilliseconds(deps.clock(), ACCOUNT_TOKEN_TTL_MS[purpose])
  await deps.accountTokens.deleteForUser(userId, purpose)
  await deps.accountTokens.create({
    id: deps.tokens.hash(token),
    userId,
    purpose,
    expiresAt,
    newEmail,
  })
  return { token, expiresAt }
}

/** Always succeeds, so the form never reveals which emails have an account. */
export const requestPasswordReset = async (
  deps: AuthDeps,
  email: string,
): Promise<void> => {
  const credentials = await deps.credentials.findByEmail(normalizeEmail(email))
  if (credentials?.status !== 'active') return

  const issued = await issueAccountToken(
    deps,
    credentials.userId,
    'password_reset',
  )
  await deps.resetEmails.send({
    to: credentials.email,
    name: credentials.name,
    link: deps.resetUrl(issued.token),
    expiresAt: issued.expiresAt,
  })
}

/** Lets the owner react if someone else changed the password. */
const notifyPasswordChanged = async (
  deps: Pick<AuthDeps, 'credentials' | 'changedEmails'>,
  userId: string,
  changedAt: Date,
): Promise<void> => {
  const credentials = await deps.credentials.findById(userId)
  if (!credentials) return
  await deps.changedEmails.send({
    to: credentials.email,
    name: credentials.name,
    changedAt,
  })
}

export type CompleteAccountTokenInput = {
  readonly token: string
  readonly password: string
  readonly purpose: PasswordTokenPurpose
}

/** Sets a password from a reset or invitation link and closes old sessions. */
export const completeAccountToken = async (
  deps: AuthDeps,
  input: CompleteAccountTokenInput,
): Promise<Result<void, AuthError>> => {
  const strength = checkPasswordStrength(input.password)
  if (!strength.ok) return strength

  const now = deps.clock()
  const tokenId = deps.tokens.hash(input.token)
  const accountToken = await deps.accountTokens.findUsable(
    tokenId,
    input.purpose,
    now,
  )
  const claimed =
    accountToken !== null && (await deps.accountTokens.claim(tokenId, now))
  if (!accountToken || !claimed) return err({ code: 'INVALID_TOKEN' })

  await deps.credentials.setPassword(
    accountToken.userId,
    await deps.hasher.hash(input.password),
  )
  if (input.purpose === 'invitation') {
    await deps.credentials.activate(accountToken.userId)
  }
  await deps.sessions.deleteForUser(accountToken.userId)
  if (input.purpose === 'password_reset') {
    await notifyPasswordChanged(deps, accountToken.userId, now)
  }
  return ok(undefined)
}

export type ChangePasswordInput = {
  readonly userId: string
  readonly currentSessionToken: string
  readonly currentPassword: string
  readonly newPassword: string
}

export const changePassword = async (
  deps: AuthDeps,
  input: ChangePasswordInput,
): Promise<Result<void, AuthError>> => {
  const credentials = await deps.credentials.findById(input.userId)
  const matches =
    credentials?.passwordHash !== undefined &&
    credentials.passwordHash !== null &&
    (await deps.hasher.verify(input.currentPassword, credentials.passwordHash))
  if (!matches) return err({ code: 'WRONG_PASSWORD' })

  const strength = checkPasswordStrength(input.newPassword)
  if (!strength.ok) return strength

  await deps.credentials.setPassword(
    input.userId,
    await deps.hasher.hash(input.newPassword),
  )
  await deps.sessions.deleteForUser(
    input.userId,
    deps.tokens.hash(input.currentSessionToken),
  )
  await notifyPasswordChanged(deps, input.userId, deps.clock())
  return ok(undefined)
}

export const revokeSessions = async (
  deps: Pick<AuthDeps, 'sessions'>,
  userId: string,
): Promise<void> => {
  await deps.sessions.deleteForUser(userId)
}
