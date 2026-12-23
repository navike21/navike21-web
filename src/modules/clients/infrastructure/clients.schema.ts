import { mediaAssetsTable } from '@modules/media/schema'
import { sql } from 'drizzle-orm'
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

import { TESTIMONIAL_STATUSES } from '../domain/testimonial'

export const testimonialStatusEnum = pgEnum(
  'testimonial_status',
  TESTIMONIAL_STATUSES,
)

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => sql`now()`),
}

export const clientsTable = pgTable(
  'clients',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    position: integer('position').notNull(),
    name: text('name').notNull(),
    siteUrl: text('site_url'),
    logoMediaId: uuid('logo_media_id').references(() => mediaAssetsTable.id, {
      onDelete: 'set null',
    }),
    visible: boolean('visible').notNull().default(true),
    ...timestamps,
  },
  (table) => [index('clients_position_idx').on(table.position)],
)

export const testimonialsTable = pgTable(
  'testimonials',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    position: integer('position').notNull(),
    quote: text('quote').notNull(),
    authorName: text('author_name').notNull(),
    authorRole: text('author_role').notNull().default(''),
    company: text('company').notNull().default(''),
    status: testimonialStatusEnum('status').notNull().default('draft'),
    ...timestamps,
  },
  (table) => [index('testimonials_position_idx').on(table.position)],
)
