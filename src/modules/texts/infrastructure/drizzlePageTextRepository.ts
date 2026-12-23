import 'server-only'
import type { Database } from '@shared/infrastructure/database'
import { eq, sql } from 'drizzle-orm'

import type { PageTextRepository } from '../domain/textPorts'
import { pageTextsTable } from './pageTexts.schema'

export const createDrizzlePageTextRepository = (
  db: Database,
): PageTextRepository => ({
  async find(page) {
    const [row] = await db
      .select()
      .from(pageTextsTable)
      .where(eq(pageTextsTable.page, page))
      .limit(1)
    return row ? { texts: row.texts, updatedAt: row.updatedAt } : null
  },
  async save(page, texts) {
    const values = { ...texts }
    await db
      .insert(pageTextsTable)
      .values({ page, texts: values })
      .onConflictDoUpdate({
        target: pageTextsTable.page,
        set: { texts: values, updatedAt: sql`now()` },
      })
  },
})
