import 'server-only'
import type { Database } from '@shared/infrastructure/database'
import { asc, eq, max } from 'drizzle-orm'

import type { Client } from '../domain/client'
import type {
  ClientRepository,
  TestimonialRepository,
} from '../domain/clientPorts'
import type { Testimonial } from '../domain/testimonial'
import { clientsTable, testimonialsTable } from './clients.schema'

type OrderedTable = typeof clientsTable | typeof testimonialsTable

const nextPosition = async (db: Database, table: OrderedTable) => {
  const [row] = await db.select({ last: max(table.position) }).from(table)
  return (row?.last ?? 0) + 1
}

/** Positions follow the order of the ids: 1, 2, 3… */
const reorderRows = async (
  db: Database,
  table: OrderedTable,
  ids: readonly string[],
) => {
  const [first, ...rest] = ids.map((id, index) =>
    db
      .update(table)
      .set({ position: index + 1 })
      .where(eq(table.id, id)),
  )
  if (!first) return
  await db.batch([first, ...rest])
}

const toClient = (row: typeof clientsTable.$inferSelect): Client => ({
  id: row.id,
  position: row.position,
  name: row.name,
  siteUrl: row.siteUrl,
  logoMediaId: row.logoMediaId,
  visible: row.visible,
  updatedAt: row.updatedAt,
})

export const createDrizzleClientRepository = (
  db: Database,
): ClientRepository => ({
  async list() {
    const rows = await db
      .select()
      .from(clientsTable)
      .orderBy(asc(clientsTable.position), asc(clientsTable.createdAt))
    return rows.map(toClient)
  },
  async findById(id) {
    const [row] = await db
      .select()
      .from(clientsTable)
      .where(eq(clientsTable.id, id))
      .limit(1)
    return row ? toClient(row) : null
  },
  async create(content) {
    const position = await nextPosition(db, clientsTable)
    const [row] = await db
      .insert(clientsTable)
      .values({ ...content, position })
      .returning()
    if (!row) throw new Error('The new client was not returned.')
    return toClient(row)
  },
  async update(id, content) {
    await db.update(clientsTable).set(content).where(eq(clientsTable.id, id))
  },
  async setVisible(id, visible) {
    await db
      .update(clientsTable)
      .set({ visible })
      .where(eq(clientsTable.id, id))
  },
  reorder: (ids) => reorderRows(db, clientsTable, ids),
  async delete(id) {
    await db.delete(clientsTable).where(eq(clientsTable.id, id))
  },
})

const toTestimonial = (
  row: typeof testimonialsTable.$inferSelect,
): Testimonial => ({
  id: row.id,
  position: row.position,
  quote: row.quote,
  authorName: row.authorName,
  authorRole: row.authorRole,
  company: row.company,
  status: row.status,
  updatedAt: row.updatedAt,
})

export const createDrizzleTestimonialRepository = (
  db: Database,
): TestimonialRepository => ({
  async list() {
    const rows = await db
      .select()
      .from(testimonialsTable)
      .orderBy(
        asc(testimonialsTable.position),
        asc(testimonialsTable.createdAt),
      )
    return rows.map(toTestimonial)
  },
  async findById(id) {
    const [row] = await db
      .select()
      .from(testimonialsTable)
      .where(eq(testimonialsTable.id, id))
      .limit(1)
    return row ? toTestimonial(row) : null
  },
  async create(content) {
    const position = await nextPosition(db, testimonialsTable)
    const [row] = await db
      .insert(testimonialsTable)
      .values({ ...content, position })
      .returning()
    if (!row) throw new Error('The new testimonial was not returned.')
    return toTestimonial(row)
  },
  async update(id, content) {
    await db
      .update(testimonialsTable)
      .set(content)
      .where(eq(testimonialsTable.id, id))
  },
  reorder: (ids) => reorderRows(db, testimonialsTable, ids),
  async delete(id) {
    await db.delete(testimonialsTable).where(eq(testimonialsTable.id, id))
  },
})
