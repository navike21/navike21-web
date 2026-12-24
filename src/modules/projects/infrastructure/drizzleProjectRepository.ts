import 'server-only'
import type { Database } from '@shared/infrastructure/database'
import { and, asc, eq, max, ne } from 'drizzle-orm'

import type { Project, ProjectContent } from '../domain/project'
import type { ProjectRepository } from '../domain/projectPorts'
import { projectsTable } from './projects.schema'

type ProjectRow = typeof projectsTable.$inferSelect

const toProject = (row: ProjectRow): Project => ({
  id: row.id,
  title: row.title,
  slug: row.slug,
  client: row.client,
  category: row.category,
  workType: row.workType,
  yearFrom: row.yearFrom,
  yearTo: row.yearTo,
  summary: row.summary,
  siteUrl: row.siteUrl,
  coverMediaId: row.coverMediaId,
  logoMediaId: row.logoMediaId,
  sections: row.sections,
  galleryMediaIds: row.galleryMediaIds,
  seoTitle: row.seoTitle,
  seoDescription: row.seoDescription,
  featured: row.featured,
  position: row.position,
  published: row.published
    ? { ...row.published, logoMediaId: row.published.logoMediaId ?? null }
    : null,
  publishedAt: row.publishedAt,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
})

/** Drizzle wants mutable arrays; the domain keeps them read-only. */
const toColumns = (content: ProjectContent) => ({
  ...content,
  sections: [...content.sections],
  galleryMediaIds: [...content.galleryMediaIds],
})

export const createDrizzleProjectRepository = (
  db: Database,
): ProjectRepository => {
  const findById = async (id: string): Promise<Project | null> => {
    const [row] = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.id, id))
      .limit(1)
    return row ? toProject(row) : null
  }

  return {
    findById,
    async list() {
      const rows = await db
        .select()
        .from(projectsTable)
        .orderBy(asc(projectsTable.position), asc(projectsTable.createdAt))
      return rows.map(toProject)
    },
    async isSlugTaken(slug, exceptId) {
      const condition =
        exceptId === ''
          ? eq(projectsTable.slug, slug)
          : and(eq(projectsTable.slug, slug), ne(projectsTable.id, exceptId))
      const [row] = await db
        .select({ id: projectsTable.id })
        .from(projectsTable)
        .where(condition)
        .limit(1)
      return row !== undefined
    },
    async create(content) {
      const [last] = await db
        .select({ position: max(projectsTable.position) })
        .from(projectsTable)
      const [created] = await db
        .insert(projectsTable)
        .values({ ...toColumns(content), position: (last?.position ?? 0) + 1 })
        .returning()
      if (!created) throw new Error('Project insert returned no row')
      return toProject(created)
    },
    async saveContent(id, content) {
      await db
        .update(projectsTable)
        .set(toColumns(content))
        .where(eq(projectsTable.id, id))
    },
    async publish(id, snapshot, publishedAt) {
      await db
        .update(projectsTable)
        .set({ published: snapshot, publishedAt })
        .where(eq(projectsTable.id, id))
    },
    async unpublish(id) {
      await db
        .update(projectsTable)
        .set({ published: null, publishedAt: null, featured: false })
        .where(eq(projectsTable.id, id))
    },
    async setFeatured(id, featured) {
      await db
        .update(projectsTable)
        .set({ featured })
        .where(eq(projectsTable.id, id))
    },
    async reorder(ids) {
      const [first, ...rest] = ids.map((id, index) =>
        db
          .update(projectsTable)
          .set({ position: index + 1 })
          .where(eq(projectsTable.id, id)),
      )
      if (!first) return
      await db.batch([first, ...rest])
    },
    async delete(id) {
      await db.delete(projectsTable).where(eq(projectsTable.id, id))
    },
  }
}
