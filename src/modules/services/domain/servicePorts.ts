import type { Service, ServiceContent, ServiceKey } from './service'

export interface ServiceRepository {
  list(): Promise<readonly Service[]>
  findByKey(key: ServiceKey): Promise<Service | null>
  isSlugTaken(slug: string, exceptKey: ServiceKey): Promise<boolean>
  save(key: ServiceKey, content: ServiceContent): Promise<void>
}

type ImageReference = {
  readonly mediaId: string
  readonly label: string
  readonly href: string
}

/** Implemented with the media module: which images exist and where they are used. */
export interface ServiceMedia {
  findExisting(ids: readonly string[]): Promise<ReadonlySet<string>>
  syncReferences(
    serviceId: string,
    references: readonly ImageReference[],
  ): Promise<void>
}

/** An image as the public pages need it. */
export type ServiceImage = {
  readonly id: string
  readonly url: string
  readonly altText: string
  readonly width: number
  readonly height: number
}

export interface ServiceImages {
  findByIds(ids: readonly string[]): Promise<readonly ServiceImage[]>
}
