import 'server-only'
import type { Database } from '@shared/infrastructure/database'
import { and, count, desc, eq, gt, gte, isNull, ne, sql } from 'drizzle-orm'

import type {
  AccountTokenRepository,
  CredentialsRepository,
  SessionRepository,
  SignInAttemptRepository,
} from '../domain/authPorts'
import {
  accountTokensTable,
  sessionsTable,
  signInAttemptsTable,
  usersTable,
} from './auth.schema'

const UNIQUE_VIOLATION = '23505'

const codeOf = (value: unknown): unknown =>
  typeof value === 'object' && value !== null && 'code' in value
    ? value.code
    : undefined

/** Postgres' code for a duplicate key, on the error or on its cause. */
const isUniqueViolation = (error: unknown): boolean => {
  const cause =
    typeof error === 'object' && error !== null && 'cause' in error
      ? error.cause
      : undefined
  return (
    codeOf(error) === UNIQUE_VIOLATION || codeOf(cause) === UNIQUE_VIOLATION
  )
}

const credentialColumns = {
  userId: usersTable.id,
  name: usersTable.name,
  email: usersTable.email,
  status: usersTable.status,
  passwordHash: usersTable.passwordHash,
}

export const createDrizzleCredentialsRepository = (
  db: Database,
): CredentialsRepository => ({
  async findByEmail(email) {
    const [row] = await db
      .select(credentialColumns)
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1)
    return row ?? null
  },
  async findById(userId) {
    const [row] = await db
      .select(credentialColumns)
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1)
    return row ?? null
  },
  async setPassword(userId, passwordHash) {
    await db
      .update(usersTable)
      .set({ passwordHash })
      .where(eq(usersTable.id, userId))
  },
  async setName(userId, name) {
    await db.update(usersTable).set({ name }).where(eq(usersTable.id, userId))
  },
  async setEmail(userId, email) {
    try {
      await db
        .update(usersTable)
        .set({ email })
        .where(eq(usersTable.id, userId))
      return true
    } catch (error) {
      if (isUniqueViolation(error)) return false
      throw error
    }
  },
  async activate(userId) {
    await db
      .update(usersTable)
      .set({ status: 'active' })
      .where(and(eq(usersTable.id, userId), eq(usersTable.status, 'invited')))
  },
  async recordSignIn(userId, at) {
    await db
      .update(usersTable)
      .set({ lastSignInAt: at })
      .where(eq(usersTable.id, userId))
  },
})

const sessionColumns = {
  id: sessionsTable.id,
  userId: sessionsTable.userId,
  expiresAt: sessionsTable.expiresAt,
  userAgent: sessionsTable.userAgent,
  city: sessionsTable.city,
  lastSeenAt: sessionsTable.lastSeenAt,
}

export const createDrizzleSessionRepository = (
  db: Database,
): SessionRepository => ({
  async create(session) {
    await db.insert(sessionsTable).values(session)
  },
  async findWithUser(sessionId) {
    const [row] = await db
      .select({
        session: sessionColumns,
        user: {
          id: usersTable.id,
          email: usersTable.email,
          name: usersTable.name,
          role: usersTable.role,
          status: usersTable.status,
          lastSignInAt: usersTable.lastSignInAt,
          createdAt: usersTable.createdAt,
        },
      })
      .from(sessionsTable)
      .innerJoin(usersTable, eq(sessionsTable.userId, usersTable.id))
      .where(eq(sessionsTable.id, sessionId))
      .limit(1)
    return row ?? null
  },
  async extend(sessionId, expiresAt) {
    await db
      .update(sessionsTable)
      .set({ expiresAt })
      .where(eq(sessionsTable.id, sessionId))
  },
  async touch(sessionId, at) {
    await db
      .update(sessionsTable)
      .set({ lastSeenAt: at })
      .where(eq(sessionsTable.id, sessionId))
  },
  async listForUser(userId, now) {
    return db
      .select({ ...sessionColumns, createdAt: sessionsTable.createdAt })
      .from(sessionsTable)
      .where(
        and(eq(sessionsTable.userId, userId), gt(sessionsTable.expiresAt, now)),
      )
      .orderBy(
        desc(
          sql`coalesce(${sessionsTable.lastSeenAt}, ${sessionsTable.createdAt})`,
        ),
      )
  },
  async delete(sessionId) {
    await db.delete(sessionsTable).where(eq(sessionsTable.id, sessionId))
  },
  async deleteOwn(userId, sessionId) {
    const deleted = await db
      .delete(sessionsTable)
      .where(
        and(eq(sessionsTable.id, sessionId), eq(sessionsTable.userId, userId)),
      )
      .returning({ id: sessionsTable.id })
    return deleted.length > 0
  },
  async deleteForUser(userId, exceptSessionId) {
    await db
      .delete(sessionsTable)
      .where(
        exceptSessionId
          ? and(
              eq(sessionsTable.userId, userId),
              ne(sessionsTable.id, exceptSessionId),
            )
          : eq(sessionsTable.userId, userId),
      )
  },
})

export const createDrizzleSignInAttemptRepository = (
  db: Database,
): SignInAttemptRepository => ({
  async countFailures(email, ipHash, since) {
    const [row] = await db
      .select({ total: count() })
      .from(signInAttemptsTable)
      .where(
        and(
          eq(signInAttemptsTable.email, email),
          eq(signInAttemptsTable.ipHash, ipHash),
          eq(signInAttemptsTable.succeeded, false),
          gte(signInAttemptsTable.createdAt, since),
        ),
      )
    return row?.total ?? 0
  },
  async record({ email, ipHash, succeeded, at }) {
    await db
      .insert(signInAttemptsTable)
      .values({ email, ipHash, succeeded, createdAt: at })
  },
})

const tokenColumns = {
  id: accountTokensTable.id,
  userId: accountTokensTable.userId,
  purpose: accountTokensTable.purpose,
  expiresAt: accountTokensTable.expiresAt,
  newEmail: accountTokensTable.newEmail,
}

export const createDrizzleAccountTokenRepository = (
  db: Database,
): AccountTokenRepository => ({
  async create(token) {
    await db.insert(accountTokensTable).values(token)
  },
  async findUsable(tokenId, purpose, now) {
    const [row] = await db
      .select(tokenColumns)
      .from(accountTokensTable)
      .where(
        and(
          eq(accountTokensTable.id, tokenId),
          eq(accountTokensTable.purpose, purpose),
          isNull(accountTokensTable.usedAt),
          gt(accountTokensTable.expiresAt, now),
        ),
      )
      .limit(1)
    return row ?? null
  },
  async claim(tokenId, at) {
    const claimed = await db
      .update(accountTokensTable)
      .set({ usedAt: at })
      .where(
        and(
          eq(accountTokensTable.id, tokenId),
          isNull(accountTokensTable.usedAt),
        ),
      )
      .returning({ id: accountTokensTable.id })
    return claimed.length > 0
  },
  async findPending(userId, purpose, now) {
    const [row] = await db
      .select(tokenColumns)
      .from(accountTokensTable)
      .where(
        and(
          eq(accountTokensTable.userId, userId),
          eq(accountTokensTable.purpose, purpose),
          isNull(accountTokensTable.usedAt),
          gt(accountTokensTable.expiresAt, now),
        ),
      )
      .orderBy(desc(accountTokensTable.createdAt))
      .limit(1)
    return row ?? null
  },
  async deleteForUser(userId, purpose) {
    await db
      .delete(accountTokensTable)
      .where(
        and(
          eq(accountTokensTable.userId, userId),
          eq(accountTokensTable.purpose, purpose),
          isNull(accountTokensTable.usedAt),
        ),
      )
  },
})
