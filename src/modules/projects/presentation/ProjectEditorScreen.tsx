import 'server-only'
import { requireUser } from '@modules/auth'
import { getMediaCatalog } from '@modules/media'
import { readAppEnv } from '@shared/infrastructure/config'
import { notFound } from 'next/navigation'

import { getProject, listProjects } from '../application/projectUseCases'
import { getProjectDeps } from '../composition'
import { contentOf, projectPath } from '../domain/project'
import { yearOptions } from './editorState'
import { ProjectEditor } from './ProjectEditor'
import { formatPublishedDay, formatUpdatedAt } from './projectLabels'

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const ProjectEditorScreen = async ({ id }: { readonly id: string }) => {
  await requireUser()
  if (!UUID_PATTERN.test(id)) notFound()
  const deps = getProjectDeps()
  const [project, all, media] = await Promise.all([
    getProject(deps, id),
    listProjects(deps),
    getMediaCatalog().listAll(),
  ])
  if (!project) notFound()

  const now = new Date()
  const published = project.published

  return (
    <ProjectEditor
      key={project.updatedAt.toISOString()}
      project={{
        id: project.id,
        content: contentOf(project),
        isPublished: project.status === 'published',
        hasUnpublishedChanges: project.hasUnpublishedChanges,
        featured: project.featured,
        position: all.findIndex((item) => item.id === project.id) + 1,
        total: all.length,
        publishedLabel: project.publishedAt
          ? formatPublishedDay(project.publishedAt)
          : null,
        updatedLabel: formatUpdatedAt(project.updatedAt, now).toLowerCase(),
        publicUrl: new URL(
          projectPath(published?.slug ?? project.slug),
          readAppEnv().appUrl,
        ).href,
      }}
      years={yearOptions(now)}
      choices={media.map((asset) => ({
        id: asset.id,
        url: asset.url,
        filename: asset.filename,
        altText: asset.altText,
        width: asset.width,
        height: asset.height,
      }))}
    />
  )
}
