import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'

import { SUBSCRIBER_SOURCES } from '../domain/subscriber'

export const subscriberSourceEnum = pgEnum(
  'subscriber_source',
  SUBSCRIBER_SOURCES,
)

export const subscribersTable = pgTable(
  'subscribers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Always saved in lower case, so one address is one row. */
    email: text('email').notNull(),
    name: text('name'),
    source: subscriberSourceEnum('source').notNull(),
    consentAt: timestamp('consent_at', { withTimezone: true }).notNull(),
    ipHash: text('ip_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    /** When the one launch email went out; null until then. */
    launchNoticeSentAt: timestamp('launch_notice_sent_at', {
      withTimezone: true,
    }),
  },
  (table) => [
    uniqueIndex('subscribers_email_idx').on(table.email),
    index('subscribers_ip_created_idx').on(table.ipHash, table.createdAt),
  ],
)
