import type { AccountTokenPurpose } from './authPolicy'
import type { Session, SessionWithUser } from './session'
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
  delete(sessionId: string): Promise<void>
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
