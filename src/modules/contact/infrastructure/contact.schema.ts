import { sql } from 'drizzle-orm'
import {
  boolean,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

import { MESSAGE_STATUSES, SERVICE_INTERESTS } from '../domain/message'

export const messageStatusEnum = pgEnum('message_status', MESSAGE_STATUSES)
export const serviceInterestEnum = pgEnum('service_interest', SERVICE_INTERESTS)

export const contactMessagesTable = pgTable(
  'contact_messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    email: text('email'),
    phone: text('phone'),
    /** What the person needs; one or more answers of the form. */
    services: serviceInterestEnum('services')
      .array()
      .notNull()
      .default(sql`'{}'`),
    /** Before several answers: the single answer. Kept for old messages. */
    service: serviceInterestEnum('service'),
    body: text('body').notNull(),
    page: text('page').notNull(),
    status: messageStatusEnum('status').notNull().default('new'),
    autoReplySent: boolean('auto_reply_sent').notNull().default(false),
    privacyAcceptedAt: timestamp('privacy_accepted_at', {
      withTimezone: true,
    }).notNull(),
    ipHash: text('ip_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [
    index('contact_messages_status_created_idx').on(
      table.status,
      table.createdAt,
    ),
    index('contact_messages_ip_created_idx').on(table.ipHash, table.createdAt),
  ],
)
