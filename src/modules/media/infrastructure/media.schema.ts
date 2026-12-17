import { usersTable } from '@modules/auth/schema'
import { sql } from 'drizzle-orm'
import {
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

import { ACCEPTED_IMAGE_TYPES, MEDIA_OWNER_TYPES } from '../domain/media'

export const mediaContentTypeEnum = pgEnum(
  'media_content_type',
  ACCEPTED_IMAGE_TYPES,
)
export const mediaOwnerTypeEnum = pgEnum('media_owner_type', MEDIA_OWNER_TYPES)

export const mediaAssetsTable = pgTable(
  'media_assets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    url: text('url').notNull().unique(),
    pathname: text('pathname').notNull(),
    filename: text('filename').notNull(),
    contentType: mediaContentTypeEnum('content_type').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    width: integer('width').notNull(),
    height: integer('height').notNull(),
    altText: text('alt_text').notNull().default(''),
    uploadedById: uuid('uploaded_by_id').references(() => usersTable.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [index('media_assets_created_at_idx').on(table.createdAt)],
)

export const mediaReferencesTable = pgTable(
  'media_references',
  {
    mediaId: uuid('media_id')
      .notNull()
      .references(() => mediaAssetsTable.id, { onDelete: 'restrict' }),
    ownerType: mediaOwnerTypeEnum('owner_type').notNull(),
    ownerId: uuid('owner_id').notNull(),
    label: text('label').notNull(),
    href: text('href').notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.mediaId, table.ownerType, table.ownerId, table.label],
    }),
    index('media_references_owner_idx').on(table.ownerType, table.ownerId),
  ],
)
