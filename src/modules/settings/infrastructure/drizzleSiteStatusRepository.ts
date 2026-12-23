import 'server-only'
import { usersTable } from '@modules/auth/schema'
import type { Database } from '@shared/infrastructure/database'
import { desc, eq, sql } from 'drizzle-orm'

import type { SiteStatusRepository } from '../domain/settingsPorts'
import { siteStatusChangesTable, siteStatusTable } from './settings.schema'

export const createDrizzleSiteStatusRepository = (
  db: Database,
): SiteStatusRepository => ({
  async find() {
    const [row] = await db
      .select({
        mode: siteStatusTable.mode,
        maintenanceUntil: siteStatusTable.maintenanceUntil,
        updatedAt: siteStatusTable.updatedAt,
        updatedBy: usersTable.name,
      })
      .from(siteStatusTable)
      .leftJoin(usersTable, eq(usersTable.id, siteStatusTable.updatedById))
      .limit(1)
    return row ?? null
  },
  async save(input, userId) {
    await db.batch([
      db
        .insert(siteStatusTable)
        .values({ id: 1, ...input, updatedById: userId })
        .onConflictDoUpdate({
          target: siteStatusTable.id,
          set: { ...input, updatedById: userId, updatedAt: sql`now()` },
        }),
      db
        .insert(siteStatusChangesTable)
        .values({ ...input, changedById: userId }),
    ])
  },
  async recentChanges(limit) {
    return db
      .select({
        mode: siteStatusChangesTable.mode,
        maintenanceUntil: siteStatusChangesTable.maintenanceUntil,
        changedAt: siteStatusChangesTable.changedAt,
        changedBy: usersTable.name,
      })
      .from(siteStatusChangesTable)
      .leftJoin(
        usersTable,
        eq(usersTable.id, siteStatusChangesTable.changedById),
      )
      .orderBy(desc(siteStatusChangesTable.changedAt))
      .limit(limit)
  },
})
