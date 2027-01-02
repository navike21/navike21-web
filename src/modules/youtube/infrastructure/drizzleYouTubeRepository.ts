import 'server-only'
import { usersTable } from '@modules/auth/schema'
import type { Database } from '@shared/infrastructure/database'
import { and, asc, desc, eq, isNull, lte, or } from 'drizzle-orm'

import type { ScheduledVideo } from '../domain/scheduledVideo'
import type {
  ScheduledVideoRepository,
  YouTubeConnectionRepository,
} from '../domain/youtubePorts'
import type { TokenCipher } from './tokenCipher'
import {
  youtubeConnectionsTable as connections,
  youtubeVideosTable as videos,
} from './youtube.schema'

type VideoRow = typeof videos.$inferSelect

const CONNECTION_ID = 'channel'

const toVideo = (row: VideoRow, ownerEmail: string | null): ScheduledVideo => ({
  id: row.id,
  title: row.title,
  description: row.description,
  tags: row.tags,
  categoryId: row.categoryId,
  madeForKids: row.madeForKids,
  containsSyntheticMedia: row.containsSyntheticMedia,
  publishAt: row.publishAt,
  file: {
    url: row.fileUrl,
    pathname: row.filePathname,
    filename: row.filename,
    contentType: row.contentType,
    sizeBytes: row.sizeBytes,
  },
  status: row.status,
  youtubeVideoId: row.youtubeVideoId,
  attempts: row.attempts,
  lastError: row.lastError,
  nextAttemptAt: row.nextAttemptAt,
  createdById: row.createdById,
  ownerEmail,
  createdAt: row.createdAt,
})

const rowsToVideos = (
  rows: readonly { video: VideoRow; ownerEmail: string | null }[],
): readonly ScheduledVideo[] =>
  rows.map(({ video, ownerEmail }) => toVideo(video, ownerEmail))

export const createDrizzleVideoRepository = (
  db: Database,
): ScheduledVideoRepository => {
  const select = () =>
    db
      .select({ video: videos, ownerEmail: usersTable.email })
      .from(videos)
      .leftJoin(usersTable, eq(usersTable.id, videos.createdById))

  const find = async (id: string): Promise<ScheduledVideo | null> => {
    const [row] = await select().where(eq(videos.id, id)).limit(1)
    return row ? toVideo(row.video, row.ownerEmail) : null
  }

  return {
    async add(video) {
      const [row] = await db
        .insert(videos)
        .values({
          title: video.title,
          description: video.description,
          tags: [...video.tags],
          categoryId: video.categoryId,
          madeForKids: video.madeForKids,
          containsSyntheticMedia: video.containsSyntheticMedia,
          publishAt: video.publishAt,
          fileUrl: video.file.url,
          filePathname: video.file.pathname,
          filename: video.file.filename,
          contentType: video.file.contentType,
          sizeBytes: video.file.sizeBytes,
          nextAttemptAt: video.createdAt,
          createdById: video.createdById,
          createdAt: video.createdAt,
        })
        .returning({ id: videos.id })
      const saved = row ? await find(row.id) : null
      if (!saved) throw new Error('The video was not saved')
      return saved
    },
    find,
    async list(limit) {
      return rowsToVideos(
        await select().orderBy(desc(videos.publishAt)).limit(limit),
      )
    },
    async due(now, limit) {
      return rowsToVideos(
        await select()
          .where(
            or(
              and(eq(videos.status, 'pending'), lte(videos.nextAttemptAt, now)),
              and(eq(videos.status, 'uploading'), lte(videos.lockedUntil, now)),
            ),
          )
          .orderBy(asc(videos.publishAt))
          .limit(limit),
      )
    },
    async onYouTube(limit) {
      return rowsToVideos(
        await select()
          .where(eq(videos.status, 'scheduled'))
          .orderBy(asc(videos.publishAt))
          .limit(limit),
      )
    },
    async claim(id, now, lockedUntil) {
      const rows = await db
        .update(videos)
        .set({ status: 'uploading', lockedUntil })
        .where(
          and(
            eq(videos.id, id),
            or(
              eq(videos.status, 'pending'),
              and(
                eq(videos.status, 'uploading'),
                or(isNull(videos.lockedUntil), lte(videos.lockedUntil, now)),
              ),
            ),
          ),
        )
        .returning({ id: videos.id })
      return rows.length > 0
    },
    async markScheduled(id, youtubeVideoId) {
      await db
        .update(videos)
        .set({
          status: 'scheduled',
          youtubeVideoId,
          lastError: null,
          nextAttemptAt: null,
          lockedUntil: null,
        })
        .where(eq(videos.id, id))
    },
    async markFailure(id, failure) {
      await db
        .update(videos)
        .set({
          status: failure.nextAttemptAt ? 'pending' : 'failed',
          attempts: failure.attempts,
          lastError: failure.lastError,
          nextAttemptAt: failure.nextAttemptAt,
          lockedUntil: null,
        })
        .where(eq(videos.id, id))
    },
    async markWaiting(id, lastError, nextAttemptAt) {
      await db
        .update(videos)
        .set({ status: 'pending', lastError, nextAttemptAt, lockedUntil: null })
        .where(eq(videos.id, id))
    },
    async setStatus(id, status, lastError) {
      await db
        .update(videos)
        .set({
          status,
          lockedUntil: null,
          ...(lastError === undefined ? {} : { lastError }),
        })
        .where(eq(videos.id, id))
    },
    async resetForRetry(id, now) {
      await db
        .update(videos)
        .set({
          status: 'pending',
          attempts: 0,
          nextAttemptAt: now,
          lockedUntil: null,
        })
        .where(and(eq(videos.id, id), eq(videos.status, 'pending')))
    },
  }
}

export const createDrizzleConnectionRepository = (
  db: Database,
  cipher: TokenCipher,
): YouTubeConnectionRepository => ({
  async find() {
    const [row] = await db
      .select({
        channelId: connections.channelId,
        channelTitle: connections.channelTitle,
        connectedAt: connections.connectedAt,
        connectedById: connections.connectedById,
        revokedAt: connections.revokedAt,
      })
      .from(connections)
      .where(eq(connections.id, CONNECTION_ID))
      .limit(1)
    return row ?? null
  },
  async refreshToken() {
    const [row] = await db
      .select({ sealed: connections.refreshTokenSealed })
      .from(connections)
      .where(eq(connections.id, CONNECTION_ID))
      .limit(1)
    return row ? cipher.decrypt(row.sealed) : null
  },
  async save(connection) {
    const values = {
      channelId: connection.channelId,
      channelTitle: connection.channelTitle,
      refreshTokenSealed: cipher.encrypt(connection.refreshToken),
      connectedById: connection.connectedById,
      connectedAt: connection.connectedAt,
      revokedAt: null,
    }
    await db
      .insert(connections)
      .values({ id: CONNECTION_ID, ...values })
      .onConflictDoUpdate({ target: connections.id, set: values })
  },
  async markRevoked(at) {
    await db
      .update(connections)
      .set({ revokedAt: at })
      .where(eq(connections.id, CONNECTION_ID))
  },
  async remove() {
    await db.delete(connections).where(eq(connections.id, CONNECTION_ID))
  },
})
