import 'server-only'
import type { User } from '@modules/auth'
import { usersTable } from '@modules/auth/schema'
import type { Database } from '@shared/infrastructure/database'
import { and, asc, count, eq } from 'drizzle-orm'

import type { UserRepository } from '../domain/userPorts'

const userColumns = {
  id: usersTable.id,
  email: usersTable.email,
  name: usersTable.name,
  role: usersTable.role,
  status: usersTable.status,
  lastSignInAt: usersTable.lastSignInAt,
  createdAt: usersTable.createdAt,
}

const firstOrNull = (rows: readonly User[]): User | null => rows[0] ?? null

export const createDrizzleUserRepository = (db: Database): UserRepository => ({
  async findById(id) {
    return firstOrNull(
      await db
        .select(userColumns)
        .from(usersTable)
        .where(eq(usersTable.id, id))
        .limit(1),
    )
  },
  async findByEmail(email) {
    return firstOrNull(
      await db
        .select(userColumns)
        .from(usersTable)
        .where(eq(usersTable.email, email))
        .limit(1),
    )
  },
  async list() {
    return db
      .select(userColumns)
      .from(usersTable)
      .orderBy(asc(usersTable.createdAt))
  },
  async countActiveAdmins() {
    const [row] = await db
      .select({ total: count() })
      .from(usersTable)
      .where(and(eq(usersTable.role, 'admin'), eq(usersTable.status, 'active')))
    return row?.total ?? 0
  },
  async createInvited(user) {
    const [created] = await db
      .insert(usersTable)
      .values({ ...user, status: 'invited' })
      .returning(userColumns)
    if (!created) throw new Error('User insert returned no row')
    return created
  },
  async updateRole(id, role) {
    await db.update(usersTable).set({ role }).where(eq(usersTable.id, id))
  },
  async updateStatus(id, status) {
    await db.update(usersTable).set({ status }).where(eq(usersTable.id, id))
  },
})
