import 'server-only'
import type { Database } from '@shared/infrastructure/database'
import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  lt,
  ne,
  or,
  type SQL,
} from 'drizzle-orm'

import type { ContactMessage } from '../domain/message'
import type { MessageFilter, MessageRepository } from '../domain/messagePorts'
import { contactMessagesTable as messages } from './contact.schema'

type MessageRow = typeof messages.$inferSelect

/** Messages from before several answers keep their single answer. */
const toMessage = ({
  ipHash: _ipHash,
  service,
  services,
  ...row
}: MessageRow): ContactMessage => ({
  ...row,
  services: services.length > 0 || service === null ? services : [service],
})

const FILTERS: Record<MessageFilter, SQL> = {
  new: eq(messages.status, 'new'),
  all: ne(messages.status, 'archived'),
  replied: eq(messages.status, 'replied'),
  archived: eq(messages.status, 'archived'),
}

/** Escapes LIKE wildcards so a search for "50%" means the text "50%". */
const likePattern = (search: string): string => {
  const escaped = search.replaceAll(/[\\%_]/g, (char) => `\\${char}`)
  return `%${escaped}%`
}

const searchCondition = (search: string): SQL | undefined => {
  if (search === '') return undefined
  const pattern = likePattern(search)
  return or(
    ilike(messages.name, pattern),
    ilike(messages.email, pattern),
    ilike(messages.phone, pattern),
    ilike(messages.body, pattern),
  )
}

export const createDrizzleMessageRepository = (
  db: Database,
): MessageRepository => ({
  async create(message) {
    const [row] = await db
      .insert(messages)
      // The single answer is still written for pages and code from before.
      .values({
        ...message,
        services: [...message.services],
        service: message.services[0] ?? null,
      })
      .returning()
    if (!row) throw new Error('The message was not saved.')
    return toMessage(row)
  },
  async findById(id) {
    const [row] = await db
      .select()
      .from(messages)
      .where(eq(messages.id, id))
      .limit(1)
    return row ? toMessage(row) : null
  },
  async list({ filter, search }) {
    const rows = await db
      .select()
      .from(messages)
      .where(and(FILTERS[filter], searchCondition(search)))
      .orderBy(desc(messages.createdAt))
      .limit(200)
    return rows.map(toMessage)
  },
  async counts() {
    const rows = await db
      .select({ status: messages.status, total: count() })
      .from(messages)
      .groupBy(messages.status)
    const of = (status: string) =>
      rows.find((row) => row.status === status)?.total ?? 0
    return {
      new: of('new'),
      all: of('new') + of('read') + of('replied'),
      replied: of('replied'),
      archived: of('archived'),
    }
  },
  async setStatus(id, status) {
    await db.update(messages).set({ status }).where(eq(messages.id, id))
  },
  async markAutoReplySent(id) {
    await db
      .update(messages)
      .set({ autoReplySent: true })
      .where(eq(messages.id, id))
  },
  async countSince(ipHash, since) {
    const [row] = await db
      .select({ total: count() })
      .from(messages)
      .where(and(eq(messages.ipHash, ipHash), gte(messages.createdAt, since)))
    return row?.total ?? 0
  },
  async delete(id) {
    const rows = await db
      .delete(messages)
      .where(eq(messages.id, id))
      .returning({ id: messages.id })
    return rows.length > 0
  },
  async deleteReceivedBefore(date) {
    const rows = await db
      .delete(messages)
      .where(lt(messages.createdAt, date))
      .returning({ id: messages.id })
    return rows.length
  },
})
