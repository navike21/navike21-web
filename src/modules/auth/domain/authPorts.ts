import type { AccountTokenPurpose } from './authPolicy'
import type { Session, SessionWithUser, StoredSession } from './session'
import type { UserStatus } from './user'

export type Credentials = {
  readonly userId: string
  readonly name: string
  readonly email: string
  readonly status: UserStatus
  readonly passwordHash: string | null
}

export interface CredentialsRepository {
  findByEmail(email: string): Promise<Credentials | null>
  findById(userId: string): Promise<Credentials | null>
  setPassword(userId: string, passwordHash: string): Promise<void>
  setName(userId: string, name: string): Promise<void>
  /** False when another account already uses the address. */
  setEmail(userId: string, email: string): Promise<boolean>
  activate(userId: string): Promise<void>
  recordSignIn(userId: string, at: Date): Promise<void>
}

export interface PasswordHasher {
  hash(password: string): Promise<string>
  verify(password: string, passwordHash: string): Promise<boolean>
}

export interface SessionRepository {
  create(session: Session): Promise<void>
  findWithUser(sessionId: string): Promise<SessionWithUser | null>
  extend(sessionId: string, expiresAt: Date): Promise<void>
  touch(sessionId: string, at: Date): Promise<void>
  /** The user's sessions that have not expired, most recent first. */
  listForUser(userId: string, now: Date): Promise<readonly StoredSession[]>
  delete(sessionId: string): Promise<void>
  /** Deletes one of the user's sessions; false when it isn't theirs. */
  deleteOwn(userId: string, sessionId: string): Promise<boolean>
  deleteForUser(userId: string, exceptSessionId?: string): Promise<void>
}

export type SignInAttempt = {
  readonly email: string
  readonly ipHash: string
  readonly succeeded: boolean
  readonly at: Date
}

export interface SignInAttemptRepository {
  countFailures(email: string, ipHash: string, since: Date): Promise<number>
  record(attempt: SignInAttempt): Promise<void>
}

export type AccountToken = {
  readonly id: string
  readonly userId: string
  readonly purpose: AccountTokenPurpose
  readonly expiresAt: Date
  /** Only for email_change: the address waiting for confirmation. */
  readonly newEmail?: string | null
}

export interface AccountTokenRepository {
  create(token: AccountToken): Promise<void>
  findUsable(
    tokenId: string,
    purpose: AccountTokenPurpose,
    now: Date,
  ): Promise<AccountToken | null>
  /** Marks the token used; false when another request used it first. */
  claim(tokenId: string, at: Date): Promise<boolean>
  findPending(
    userId: string,
    purpose: AccountTokenPurpose,
    now: Date,
  ): Promise<AccountToken | null>
  deleteForUser(userId: string, purpose: AccountTokenPurpose): Promise<void>
}

export interface TokenService {
  generate(): string
  hash(token: string): string
}

type PasswordResetEmail = {
  readonly to: string
  readonly name: string
  readonly link: URL
  readonly expiresAt: Date
}

export interface PasswordResetSender {
  send(email: PasswordResetEmail): Promise<boolean>
}

type PasswordChangedEmail = {
  readonly to: string
  readonly name: string
  readonly changedAt: Date
}

export interface PasswordChangedSender {
  send(email: PasswordChangedEmail): Promise<boolean>
}

type EmailChangeConfirmation = {
  readonly to: string
  readonly name: string
  readonly link: URL
  readonly expiresAt: Date
}

type EmailChangedNotice = {
  readonly to: string
  readonly name: string
  readonly newEmail: string
  readonly changedAt: Date
}

export interface EmailChangeSender {
  sendConfirmation(email: EmailChangeConfirmation): Promise<boolean>
  sendNotice(email: EmailChangedNotice): Promise<boolean>
}
