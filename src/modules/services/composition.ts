import 'server-only'
import { getMediaCatalog } from '@modules/media'
import { getDatabase } from '@shared/infrastructure/database'

import type { ServiceDeps } from './application/serviceUseCases'
import type { ServiceImages, ServiceRepository } from './domain/servicePorts'
import { createDrizzleServiceRepository } from './infrastructure/drizzleServiceRepository'

export const getServiceDeps = (): ServiceDeps => {
  const catalog = getMediaCatalog()
  return {
    services: createDrizzleServiceRepository(getDatabase()),
    media: {
      findExisting: catalog.findExisting,
      syncReferences: (serviceId, references) =>
        catalog.syncReferences(
          { ownerType: 'service', ownerId: serviceId },
          references,
        ),
    },
  }
}

export type PublicServiceDeps = {
  readonly services: ServiceRepository
  readonly images: ServiceImages
}

/** Read-only access for the public pages. */
export const getPublicServiceDeps = (): PublicServiceDeps => {
  const catalog = getMediaCatalog()
  return {
    services: createDrizzleServiceRepository(getDatabase()),
    images: { findByIds: catalog.findByIds },
  }
}
