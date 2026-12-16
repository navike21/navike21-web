import 'server-only'
import { getMediaCatalog } from '@modules/media'
import { systemClock } from '@shared/domain'
import { getDatabase } from '@shared/infrastructure/database'

import type { ProjectDeps } from './application/projectUseCases'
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
