import { usersTable } from '@modules/auth/schema'
import { sql } from 'drizzle-orm'
import {
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

import { SITE_STATUS_MODES } from '../domain/siteStatus'

export const siteModeEnum = pgEnum('site_mode', SITE_STATUS_MODES)

/** One row at most (id 1): the status of this environment's public site. */
export const siteStatusTable = pgTable(
  'site_status',
  {
    id: integer('id').primaryKey().default(1),
    mode: siteModeEnum('mode').notNull(),
    maintenanceUntil: timestamp('maintenance_until', { withTimezone: true }),
    updatedById: uuid('updated_by_id').references(() => usersTable.id, {
      onDelete: 'set null',
    }),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [check('site_status_single_row', sql`${table.id} = 1`)],
)

/** Who changed the status and when, newest first in the gestor. */
export const siteStatusChangesTable = pgTable(
  'site_status_changes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    mode: siteModeEnum('mode').notNull(),
    maintenanceUntil: timestamp('maintenance_until', { withTimezone: true }),
    changedById: uuid('changed_by_id').references(() => usersTable.id, {
      onDelete: 'set null',
    }),
    changedAt: timestamp('changed_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index('site_status_changes_changed_at_idx').on(table.changedAt)],
)
