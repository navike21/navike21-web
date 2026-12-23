import 'server-only'
import { getMediaCatalog } from '@modules/media'
import { getDatabase } from '@shared/infrastructure/database'

import type { ClientDeps } from './application/clientUseCases'
import {
  createDrizzleClientRepository,
  createDrizzleTestimonialRepository,
} from './infrastructure/drizzleClientRepository'

export const getClientDeps = (): ClientDeps => {
  const catalog = getMediaCatalog()
  const db = getDatabase()
  return {
    clients: createDrizzleClientRepository(db),
    testimonials: createDrizzleTestimonialRepository(db),
    media: {
      findExisting: catalog.findExisting,
      syncReferences: (clientId, references) =>
        catalog.syncReferences(
          { ownerType: 'client', ownerId: clientId },
          references,
        ),
    },
  }
}
