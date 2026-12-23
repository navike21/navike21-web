import { err, ok, type Result } from '@shared/domain'

import {
  checkService,
  tidyContent,
  type Service,
  type ServiceContent,
  type ServiceKey,
} from '../domain/service'
import type { ServiceError } from '../domain/serviceErrors'
import type { ServiceMedia, ServiceRepository } from '../domain/servicePorts'

export type ServiceDeps = {
  readonly services: ServiceRepository
  readonly media: ServiceMedia
}

export const serviceAdminHref = (
  key: ServiceKey,
): `/admin/servicios?servicio=${ServiceKey}` =>
  `/admin/servicios?servicio=${key}`

export const listServices = (
  deps: Pick<ServiceDeps, 'services'>,
): Promise<readonly Service[]> => deps.services.list()

/** One service by its public address, or null. */
export const findServiceBySlug = async (
  deps: Pick<ServiceDeps, 'services'>,
  slug: string,
): Promise<Service | null> =>
  (await deps.services.list()).find((service) => service.slug === slug) ?? null

export type SaveServiceInput = {
  readonly key: ServiceKey
  readonly content: ServiceContent
}

/** Saves and publishes at once: services have no drafts. */
export const saveService = async (
  deps: ServiceDeps,
  input: SaveServiceInput,
): Promise<Result<void, ServiceError>> => {
  const service = await deps.services.findByKey(input.key)
  if (!service) return err({ code: 'SERVICE_NOT_FOUND' })
  const content = tidyContent(input.content)
  const valid = checkService(content)
  if (!valid.ok) return valid
  if (await deps.services.isSlugTaken(content.slug, input.key)) {
    return err({ code: 'SLUG_TAKEN' })
  }
  if (content.imageMediaId) {
    const found = await deps.media.findExisting([content.imageMediaId])
    if (!found.has(content.imageMediaId))
      return err({ code: 'MEDIA_NOT_FOUND' })
  }
  await deps.services.save(input.key, content)
  await deps.media.syncReferences(
    service.id,
    content.imageMediaId
      ? [
          {
            mediaId: content.imageMediaId,
            label: `Servicio · ${content.name}`,
            href: serviceAdminHref(input.key),
          },
        ]
      : [],
  )
  return ok(undefined)
}
