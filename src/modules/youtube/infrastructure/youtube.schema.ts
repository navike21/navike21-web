import { usersTable } from '@modules/auth/schema'
import { sql } from 'drizzle-orm'
import {
  bigint,
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

import {
  ACCEPTED_VIDEO_TYPES,
  VIDEO_CATEGORIES,
  VIDEO_STATUSES,
} from '../domain/scheduledVideo'

export const youtubeVideoStatusEnum = pgEnum(
  'youtube_video_status',
  VIDEO_STATUSES,
)
export const youtubeVideoTypeEnum = pgEnum(
  'youtube_video_type',
  ACCEPTED_VIDEO_TYPES,
)
export const youtubeCategoryEnum = pgEnum('youtube_category', VIDEO_CATEGORIES)

/** One row at most: the channel the gestor publishes to. */
export const youtubeConnectionsTable = pgTable('youtube_connections', {
  id: text('id').primaryKey().default('channel'),
  channelId: text('channel_id').notNull(),
  channelTitle: text('channel_title').notNull(),
  /** AES-256-GCM with YOUTUBE_TOKEN_KEY; never stored in clear text. */
  refreshTokenSealed: text('refresh_token_sealed').notNull(),
  connectedById: uuid('connected_by_id').references(() => usersTable.id, {
    onDelete: 'set null',
  }),
  connectedAt: timestamp('connected_at', { withTimezone: true }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
})

export const youtubeVideosTable = pgTable(
  'youtube_videos',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    tags: text('tags')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    categoryId: youtubeCategoryEnum('category_id').notNull(),
    madeForKids: boolean('made_for_kids').notNull().default(false),
    containsSyntheticMedia: boolean('contains_synthetic_media')
      .notNull()
      .default(false),
    publishAt: timestamp('publish_at', { withTimezone: true }).notNull(),
    fileUrl: text('file_url').notNull(),
    filePathname: text('file_pathname').notNull(),
    filename: text('filename').notNull(),
    contentType: youtubeVideoTypeEnum('content_type').notNull(),
    sizeBytes: bigint('size_bytes', { mode: 'number' }).notNull(),
    status: youtubeVideoStatusEnum('status').notNull().default('pending'),
    youtubeVideoId: text('youtube_video_id'),
    attempts: integer('attempts').notNull().default(0),
    lastError: text('last_error'),
    nextAttemptAt: timestamp('next_attempt_at', { withTimezone: true }),
    /** While an upload runs; a later run may take the video after this. */
    lockedUntil: timestamp('locked_until', { withTimezone: true }),
    createdById: uuid('created_by_id').references(() => usersTable.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [
    index('youtube_videos_status_next_idx').on(
      table.status,
      table.nextAttemptAt,
    ),
    index('youtube_videos_publish_at_idx').on(table.publishAt),
  ],
)
