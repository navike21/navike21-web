import 'server-only'
import { connection } from 'next/server'
import { cache } from 'react'

import { listServices } from '../../application/serviceUseCases'
import { getPublicServiceDeps } from '../../composition'
import { toPublicService, type PublicService } from './publicServiceView'

/** The four services in order, with their images. Read on every request. */
export const loadPublicServices = cache(
  async (): Promise<readonly PublicService[]> => {
    await connection()
    const deps = getPublicServiceDeps()
    const services = await listServices(deps)
    const ids = services.flatMap((service) =>
      service.imageMediaId ? [service.imageMediaId] : [],
    )
    const images = ids.length > 0 ? await deps.images.findByIds(ids) : []
    return services.map((service) => toPublicService(service, images))
  },
)

/** One service by its address, or null. */
export const loadPublicService = cache(
  async (slug: string): Promise<PublicService | null> =>
    (await loadPublicServices()).find(
      (service) => service.href === `/servicios/${slug}`,
    ) ?? null,
)

/** The services as footer links: name and page, in order. */
export const loadServiceLinks = cache(
  async (): Promise<readonly Pick<PublicService, 'name' | 'href'>[]> =>
    (await loadPublicServices()).map(({ name, href }) => ({ name, href })),
)

/** Each service's key and page, so Conversemos can pick its answer there. */
export const loadServicePages = cache(
  async (): Promise<readonly Pick<PublicService, 'key' | 'href'>[]> =>
    (await loadPublicServices()).map(({ key, href }) => ({ key, href })),
)
