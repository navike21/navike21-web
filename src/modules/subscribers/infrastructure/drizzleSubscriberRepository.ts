import 'server-only'
import type { Database } from '@shared/infrastructure/database'
import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  isNotNull,
  isNull,
  or,
} from 'drizzle-orm'

import { SUBSCRIBER_LIMITS, type Subscriber } from '../domain/subscriber'
import type { SubscriberRepository } from '../domain/subscriberPorts'
import { subscribersTable as subscribers } from './subscribers.schema'

type SubscriberRow = typeof subscribers.$inferSelect

const toSubscriber = ({
  ipHash: _ipHash,
  launchNoticeSentAt: _launchNoticeSentAt,
  ...row
}: SubscriberRow): Subscriber => row

/** Escapes LIKE wildcards so a search for "50%" means the text "50%". */
const likePattern = (search: string): string => {
  const escaped = search.replaceAll(/[\\%_]/g, (char) => `\\${char}`)
  return `%${escaped}%`
}

export const createDrizzleSubscriberRepository = (
  db: Database,
): SubscriberRepository => ({
  async add(subscriber) {
    const rows = await db
      .insert(subscribers)
      .values(subscriber)
      .onConflictDoNothing({ target: subscribers.email })
      .returning({ id: subscribers.id })
    return rows.length > 0 ? 'added' : 'exists'
  },
  async list({ search }) {
    const pattern = likePattern(search)
    const rows = await db
      .select()
      .from(subscribers)
      .where(
        search === ''
          ? undefined
          : or(
              ilike(subscribers.email, pattern),
              ilike(subscribers.name, pattern),
            ),
      )
      .orderBy(desc(subscribers.createdAt))
      .limit(SUBSCRIBER_LIMITS.page)
    return rows.map(toSubscriber)
  },
  async count() {
    const [row] = await db.select({ total: count() }).from(subscribers)
    return row?.total ?? 0
  },
  async countSince(ipHash, since) {
    const [row] = await db
      .select({ total: count() })
      .from(subscribers)
      .where(
        and(eq(subscribers.ipHash, ipHash), gte(subscribers.createdAt, since)),
      )
    return row?.total ?? 0
  },
  async launchNoticeStatus() {
    const [row] = await db
      .select({
        total: count(),
        sent: count(subscribers.launchNoticeSentAt),
      })
      .from(subscribers)
    return { total: row?.total ?? 0, sent: row?.sent ?? 0 }
  },
  async pendingLaunchNotice(limit) {
    return db
      .select({
        id: subscribers.id,
        email: subscribers.email,
        name: subscribers.name,
      })
      .from(subscribers)
      .where(isNull(subscribers.launchNoticeSentAt))
      .orderBy(asc(subscribers.createdAt))
      .limit(limit)
  },
  async claimLaunchNotice(id, at) {
    const rows = await db
      .update(subscribers)
      .set({ launchNoticeSentAt: at })
      .where(
        and(eq(subscribers.id, id), isNull(subscribers.launchNoticeSentAt)),
      )
      .returning({ id: subscribers.id })
    return rows.length > 0
  },
  async releaseLaunchNotice(id) {
    await db
      .update(subscribers)
      .set({ launchNoticeSentAt: null })
      .where(
        and(eq(subscribers.id, id), isNotNull(subscribers.launchNoticeSentAt)),
      )
  },
  async delete(id) {
    const rows = await db
      .delete(subscribers)
      .where(eq(subscribers.id, id))
      .returning({ id: subscribers.id })
    return rows.length > 0
  },
})
