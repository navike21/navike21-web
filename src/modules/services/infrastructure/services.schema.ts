import { mediaAssetsTable } from '@modules/media/schema'
import { sql } from 'drizzle-orm'
import {
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

import {
  CTA_TARGETS,
  SERVICE_KEYS,
  type ServiceInclude,
} from '../domain/service'

export const serviceKeyEnum = pgEnum('service_key', SERVICE_KEYS)
export const serviceCtaTargetEnum = pgEnum('service_cta_target', CTA_TARGETS)

/** Four fixed rows, created by the migration: they are edited, never added or removed. */
export const servicesTable = pgTable('services', {
  id: uuid('id').primaryKey().defaultRandom(),
  key: serviceKeyEnum('key').notNull().unique(),
  position: integer('position').notNull().unique(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  summary: text('summary').notNull().default(''),
  keyPoints: jsonb('key_points')
    .$type<readonly string[]>()
    .notNull()
    .default([]),
  intro: text('intro').notNull().default(''),
  includes: jsonb('includes')
    .$type<readonly ServiceInclude[]>()
    .notNull()
    .default([]),
  ctaLabel: text('cta_label').notNull().default('Conversemos'),
  ctaTarget: serviceCtaTargetEnum('cta_target').notNull().default('contact'),
  imageMediaId: uuid('image_media_id').references(() => mediaAssetsTable.id, {
    onDelete: 'set null',
  }),
  seoTitle: text('seo_title').notNull().default(''),
  seoDescription: text('seo_description').notNull().default(''),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => sql`now()`),
})
