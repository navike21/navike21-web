import 'server-only'
import { usersTable } from '@modules/auth/schema'
import type { Database } from '@shared/infrastructure/database'
import {
  and,
  asc,
  desc,
  eq,
  exists,
  ilike,
  inArray,
  not,
  or,
  sql,
  sum,
  type SQL,
} from 'drizzle-orm'

import type { MediaAsset, MediaQuery } from '../domain/media'
import type { MediaRepository } from '../domain/mediaPorts'
import { mediaAssetsTable, mediaReferencesTable } from './media.schema'

type MediaRow = Omit<MediaAsset, 'uploadedBy'> & {
  readonly uploaderId: string | null
  readonly uploaderName: string | null
}

const mediaColumns = {
  id: mediaAssetsTable.id,
  url: mediaAssetsTable.url,
  pathname: mediaAssetsTable.pathname,
  filename: mediaAssetsTable.filename,
  contentType: mediaAssetsTable.contentType,
  sizeBytes: mediaAssetsTable.sizeBytes,
  width: mediaAssetsTable.width,
  height: mediaAssetsTable.height,
  altText: mediaAssetsTable.altText,
  createdAt: mediaAssetsTable.createdAt,
  updatedAt: mediaAssetsTable.updatedAt,
  uploaderId: usersTable.id,
  uploaderName: usersTable.name,
}

const toAsset = ({
  uploaderId,
  uploaderName,
  ...row
}: MediaRow): MediaAsset => ({
  ...row,
  uploadedBy:
    uploaderId && uploaderName ? { id: uploaderId, name: uploaderName } : null,
})

const escapeLike = (value: string): string =>
  value.replaceAll(/[\\%_]/g, (character) => `\\${character}`)

const ORDER_BY = {
  recent: [desc(mediaAssetsTable.createdAt)],
  oldest: [asc(mediaAssetsTable.createdAt)],
  name: [asc(mediaAssetsTable.filename)],
  size: [desc(mediaAssetsTable.sizeBytes)],
} as const

export const createDrizzleMediaRepository = (db: Database): MediaRepository => {
  const selectAssets = () =>
    db
      .select(mediaColumns)
      .from(mediaAssetsTable)
      .leftJoin(usersTable, eq(usersTable.id, mediaAssetsTable.uploadedById))

  const isUsed = exists(
    db
      .select({ one: sql`1` })
      .from(mediaReferencesTable)
      .where(eq(mediaReferencesTable.mediaId, mediaAssetsTable.id)),
  )

  const buildFilters = (query: MediaQuery): SQL | undefined => {
    const filters: SQL[] = []
    const search = query.search.trim()
    if (search !== '') {
      const pattern = `%${escapeLike(search)}%`
      const match = or(
        ilike(mediaAssetsTable.filename, pattern),
        ilike(mediaAssetsTable.altText, pattern),
      )
      if (match) filters.push(match)
    }
    if (query.usage === 'used') filters.push(isUsed)
    if (query.usage === 'unused') filters.push(not(isUsed))
    if (query.usage === 'missing_alt') {
      filters.push(eq(mediaAssetsTable.altText, ''))
    }
    return filters.length > 0 ? and(...filters) : undefined
  }

  const findById = async (id: string): Promise<MediaAsset | null> => {
    const [row] = await selectAssets()
      .where(eq(mediaAssetsTable.id, id))
      .limit(1)
    return row ? toAsset(row) : null
  }

  return {
    findById,
    async list(query) {
      const rows = await selectAssets()
        .where(buildFilters(query))
        .orderBy(...ORDER_BY[query.sort])
      return rows.map(toAsset)
    },
    async findByIds(ids) {
      if (ids.length === 0) return []
      const rows = await selectAssets().where(
        inArray(mediaAssetsTable.id, [...ids]),
      )
      return rows.map(toAsset)
    },
    async insert(asset) {
      const [created] = await db
        .insert(mediaAssetsTable)
        .values(asset)
        .returning({ id: mediaAssetsTable.id })
      if (!created) throw new Error('Media insert returned no row')
      const stored = await findById(created.id)
      if (!stored) throw new Error('Inserted media could not be read back')
      return stored
    },
    async updateAltText(id, altText) {
      await db
        .update(mediaAssetsTable)
        .set({ altText })
        .where(eq(mediaAssetsTable.id, id))
    },
    async updateFile(id, file) {
      await db
        .update(mediaAssetsTable)
        .set(file)
        .where(eq(mediaAssetsTable.id, id))
    },
    async delete(id) {
      await db.delete(mediaAssetsTable).where(eq(mediaAssetsTable.id, id))
    },
    async totalBytes() {
      const [row] = await db
        .select({ total: sum(mediaAssetsTable.sizeBytes) })
        .from(mediaAssetsTable)
      return Number(row?.total ?? 0)
    },
    async referencesTo(mediaId) {
      return db
        .select({
          mediaId: mediaReferencesTable.mediaId,
          ownerType: mediaReferencesTable.ownerType,
          ownerId: mediaReferencesTable.ownerId,
          label: mediaReferencesTable.label,
          href: mediaReferencesTable.href,
        })
        .from(mediaReferencesTable)
        .where(eq(mediaReferencesTable.mediaId, mediaId))
        .orderBy(asc(mediaReferencesTable.label))
    },
    async replaceReferences(owner, references) {
      const ownedBy = and(
        eq(mediaReferencesTable.ownerType, owner.ownerType),
        eq(mediaReferencesTable.ownerId, owner.ownerId),
      )
      const remove = db.delete(mediaReferencesTable).where(ownedBy)
      if (references.length === 0) {
        await remove
        return
      }
      const insert = db
        .insert(mediaReferencesTable)
        .values(references.map((reference) => ({ ...owner, ...reference })))
      // neon-http runs a batch as one transaction: no moment without references.
      await db.batch([remove, insert])
    },
  }
}
