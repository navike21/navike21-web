import { mediaAssetsTable } from '@modules/media/schema'
import { sql } from 'drizzle-orm'
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

import {
  PROJECT_CATEGORIES,
  type ProjectContent,
  type ProjectSection,
} from '../domain/project'

/* Snapshots published before the logo existed have no logoMediaId. */
export type StoredContent = Omit<ProjectContent, 'logoMediaId'> & {
  readonly logoMediaId?: string | null
}

export const projectCategoryEnum = pgEnum(
  'project_category',
  PROJECT_CATEGORIES,
)

export const projectsTable = pgTable(
  'projects',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    client: text('client').notNull().default(''),
    category: projectCategoryEnum('category').notNull(),
    workType: text('work_type').notNull().default(''),
    yearFrom: integer('year_from').notNull(),
    yearTo: integer('year_to'),
    summary: text('summary').notNull().default(''),
    siteUrl: text('site_url'),
    coverMediaId: uuid('cover_media_id').references(() => mediaAssetsTable.id, {
      onDelete: 'set null',
    }),
    logoMediaId: uuid('logo_media_id').references(() => mediaAssetsTable.id, {
      onDelete: 'set null',
    }),
    sections: jsonb('sections')
      .$type<readonly ProjectSection[]>()
      .notNull()
      .default([]),
    galleryMediaIds: uuid('gallery_media_ids')
      .array()
      .notNull()
      .default(sql`'{}'::uuid[]`),
    seoTitle: text('seo_title').notNull().default(''),
    seoDescription: text('seo_description').notNull().default(''),
    featured: boolean('featured').notNull().default(false),
    position: integer('position').notNull(),
    published: jsonb('published').$type<StoredContent>(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [index('projects_position_idx').on(table.position)],
)
