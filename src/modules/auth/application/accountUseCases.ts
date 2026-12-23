import { err, ok, type Result } from '@shared/domain'

import type { AuthError } from '../domain/authErrors'
import { describeDevice } from '../domain/device'
import { normalizeEmail } from '../domain/user'
import { type AuthDeps, issueAccountToken } from './authUseCases'

export type ProfileInput = {
  readonly userId: string
  readonly name: string
  readonly email: string
}

export type ProfileResult = {
  /** The new address that still has to be confirmed, if any. */
  readonly pendingEmail: string | null
}

/** Saves the name now; a new email waits for the link sent to it. */
export const updateProfile = async (
  deps: AuthDeps,
  input: ProfileInput,
): Promise<Result<ProfileResult, AuthError>> => {
  const credentials = await deps.credentials.findById(input.userId)
  if (!credentials) return err({ code: 'INVALID_CREDENTIALS' })

  const name = input.name.trim()
  if (name !== credentials.name) {
    await deps.credentials.setName(input.userId, name)
  }

  const email = normalizeEmail(input.email)
  if (email === credentials.email) return ok({ pendingEmail: null })

  const owner = await deps.credentials.findByEmail(email)
  if (owner) return err({ code: 'EMAIL_TAKEN' })

  const issued = await issueAccountToken(
    deps,
    input.userId,
    'email_change',
    email,
  )
  await deps.emailChanges.sendConfirmation({
    to: email,
    name,
    link: deps.confirmEmailUrl(issued.token),
    expiresAt: issued.expiresAt,
  })
  return ok({ pendingEmail: email })
}

/** Moves the account to the confirmed address and tells the old one. */
export const confirmEmailChange = async (
  deps: AuthDeps,
  token: string,
): Promise<Result<string, AuthError>> => {
  const now = deps.clock()
  const tokenId = deps.tokens.hash(token)
  const accountToken = await deps.accountTokens.findUsable(
    tokenId,
    'email_change',
    now,
  )
  const newEmail = accountToken?.newEmail
  if (!accountToken || !newEmail) return err({ code: 'INVALID_TOKEN' })

  const before = await deps.credentials.findById(accountToken.userId)
  if (!before || !(await deps.accountTokens.claim(tokenId, now))) {
    return err({ code: 'INVALID_TOKEN' })
  }
  if (!(await deps.credentials.setEmail(accountToken.userId, newEmail))) {
    return err({ code: 'EMAIL_TAKEN' })
  }
  await deps.emailChanges.sendNotice({
    to: before.email,
    name: before.name,
    newEmail,
    changedAt: now,
  })
  return ok(newEmail)
}

export const findPendingEmail = async (
  deps: Pick<AuthDeps, 'accountTokens' | 'clock'>,
  userId: string,
): Promise<string | null> => {
  const pending = await deps.accountTokens.findPending(
    userId,
    'email_change',
    deps.clock(),
  )
  return pending?.newEmail ?? null
}

export type OpenSession = {
  readonly id: string
  readonly device: string
  readonly city: string | null
  readonly lastSeenAt: Date
  readonly current: boolean
}

/** The user's open sessions, the one in use first. */
export const listOpenSessions = async (
  deps: Pick<AuthDeps, 'sessions' | 'tokens' | 'clock'>,
  userId: string,
  currentToken: string | undefined,
): Promise<readonly OpenSession[]> => {
  const currentId = currentToken ? deps.tokens.hash(currentToken) : undefined
  const stored = await deps.sessions.listForUser(userId, deps.clock())
  const sessions = stored.map((session) => ({
    id: session.id,
    device: describeDevice(session.userAgent),
    city: session.city,
    lastSeenAt: session.lastSeenAt ?? session.createdAt,
    current: session.id === currentId,
  }))
  return [
    ...sessions.filter((session) => session.current),
    ...sessions.filter((session) => !session.current),
  ]
}

/** Closes another of the user's own sessions; never the one in use. */
export const closeOwnSession = async (
  deps: Pick<AuthDeps, 'sessions' | 'tokens'>,
  input: {
    readonly userId: string
    readonly sessionId: string
    readonly currentToken: string | undefined
  },
): Promise<Result<void, AuthError>> => {
  const isCurrent =
    input.currentToken !== undefined &&
    deps.tokens.hash(input.currentToken) === input.sessionId
  if (isCurrent) return err({ code: 'SESSION_NOT_FOUND' })
  const closed = await deps.sessions.deleteOwn(input.userId, input.sessionId)
  return closed ? ok(undefined) : err({ code: 'SESSION_NOT_FOUND' })
}
