import 'server-only'
import type { Database } from '@shared/infrastructure/database'
import { and, asc, eq, ne } from 'drizzle-orm'

import type { Service, ServiceContent } from '../domain/service'
import type { ServiceRepository } from '../domain/servicePorts'
import { servicesTable } from './services.schema'

type ServiceRow = typeof servicesTable.$inferSelect

const toService = (row: ServiceRow): Service => ({
  id: row.id,
  key: row.key,
  position: row.position,
  slug: row.slug,
  name: row.name,
  summary: row.summary,
  keyPoints: row.keyPoints,
  intro: row.intro,
  includes: row.includes,
  ctaLabel: row.ctaLabel,
  ctaTarget: row.ctaTarget,
  imageMediaId: row.imageMediaId,
  seoTitle: row.seoTitle,
  seoDescription: row.seoDescription,
  updatedAt: row.updatedAt,
})

/** Drizzle wants mutable arrays; the domain keeps them read-only. */
const toColumns = (content: ServiceContent) => ({
  ...content,
  keyPoints: [...content.keyPoints],
  includes: content.includes.map((item) => ({ ...item })),
})

export const createDrizzleServiceRepository = (
  db: Database,
): ServiceRepository => ({
  async list() {
    const rows = await db
      .select()
      .from(servicesTable)
      .orderBy(asc(servicesTable.position))
    return rows.map(toService)
  },
  async findByKey(key) {
    const [row] = await db
      .select()
      .from(servicesTable)
      .where(eq(servicesTable.key, key))
      .limit(1)
    return row ? toService(row) : null
  },
  async isSlugTaken(slug, exceptKey) {
    const [row] = await db
      .select({ key: servicesTable.key })
      .from(servicesTable)
      .where(
        and(eq(servicesTable.slug, slug), ne(servicesTable.key, exceptKey)),
      )
      .limit(1)
    return row !== undefined
  },
  async save(key, content) {
    await db
      .update(servicesTable)
      .set(toColumns(content))
      .where(eq(servicesTable.key, key))
  },
})
