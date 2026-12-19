import 'server-only'
import { getMediaCatalog } from '@modules/media'
import { systemClock } from '@shared/domain'
import { getDatabase } from '@shared/infrastructure/database'

import type { ProjectDeps } from './application/projectUseCases'
import type { ProjectImages, ProjectRepository } from './domain/projectPorts'
import { createDrizzleProjectRepository } from './infrastructure/drizzleProjectRepository'

export const getProjectDeps = (): ProjectDeps => {
  const catalog = getMediaCatalog()
  return {
    projects: createDrizzleProjectRepository(getDatabase()),
    media: {
      findExisting: catalog.findExisting,
      syncReferences: (projectId, references) =>
        catalog.syncReferences(
          { ownerType: 'project', ownerId: projectId },
          references,
        ),
    },
    clock: systemClock,
  }
}

export type PublicProjectDeps = {
  readonly projects: ProjectRepository
  readonly images: ProjectImages
}

/** Read-only access for the public pages. */
export const getPublicProjectDeps = (): PublicProjectDeps => {
  const catalog = getMediaCatalog()
  return {
    projects: createDrizzleProjectRepository(getDatabase()),
    images: { findByIds: catalog.findByIds },
  }
}
