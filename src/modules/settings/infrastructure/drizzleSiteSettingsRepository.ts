import 'server-only'
import { usersTable } from '@modules/auth/schema'
import type { Database } from '@shared/infrastructure/database'
import { eq, sql } from 'drizzle-orm'

import type { SiteSettingsRepository } from '../domain/settingsPorts'
import { readSettingsContent } from '../domain/siteSettings'
import { siteSettingsTable } from './settings.schema'

export const createDrizzleSiteSettingsRepository = (
  db: Database,
): SiteSettingsRepository => ({
  async find() {
    const [row] = await db
      .select({
        content: siteSettingsTable.content,
        shareImageId: siteSettingsTable.shareImageId,
        updatedAt: siteSettingsTable.updatedAt,
        updatedBy: usersTable.name,
      })
      .from(siteSettingsTable)
      .leftJoin(usersTable, eq(usersTable.id, siteSettingsTable.updatedById))
      .limit(1)
    if (!row) return null
    return {
      settings: {
        ...readSettingsContent(row.content),
        shareImageId: row.shareImageId,
      },
      updatedAt: row.updatedAt,
      updatedBy: row.updatedBy,
    }
  },
  async save({ shareImageId, ...content }, userId) {
    await db
      .insert(siteSettingsTable)
      .values({ id: 1, content, shareImageId, updatedById: userId })
      .onConflictDoUpdate({
        target: siteSettingsTable.id,
        set: {
          content,
          shareImageId,
          updatedById: userId,
          updatedAt: sql`now()`,
        },
      })
  },
})
