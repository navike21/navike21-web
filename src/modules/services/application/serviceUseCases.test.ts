import type { Service } from '../domain/service'
import type { ServiceMedia, ServiceRepository } from '../domain/servicePorts'
import { buildService, WEB_CONTENT } from '../testFixtures'
import {
  findServiceBySlug,
  saveService,
  type ServiceDeps,
} from './serviceUseCases'

type DepsOptions = {
  readonly stored?: readonly Service[]
  readonly takenSlugs?: readonly string[]
  readonly existingMedia?: readonly string[]
}

const createDeps = ({
  stored = [buildService()],
  takenSlugs = [],
  existingMedia = ['image-1'],
}: DepsOptions = {}) => {
  const services = {
    list: vi.fn<ServiceRepository['list']>(async () => stored),
    findByKey: vi.fn<ServiceRepository['findByKey']>(
      async (key) => stored.find((service) => service.key === key) ?? null,
    ),
    isSlugTaken: vi.fn<ServiceRepository['isSlugTaken']>(async (slug) =>
      takenSlugs.includes(slug),
    ),
    save: vi.fn<ServiceRepository['save']>(async () => undefined),
  }
  const media = {
    findExisting: vi.fn<ServiceMedia['findExisting']>(
      async (ids) => new Set(ids.filter((id) => existingMedia.includes(id))),
    ),
    syncReferences: vi.fn<ServiceMedia['syncReferences']>(
      async () => undefined,
    ),
  }
  const deps: ServiceDeps = { services, media }
  return { deps, services, media }
}

describe('saveService', () => {
  it('saves the tidy content and records where the image is used', async () => {
    const { deps, services, media } = createDeps()
    const result = await saveService(deps, {
      key: 'web',
      content: { ...WEB_CONTENT, keyPoints: [...WEB_CONTENT.keyPoints, ' '] },
    })
    expect(result.ok).toBe(true)
    expect(services.save).toHaveBeenCalledWith('web', WEB_CONTENT)
    expect(media.syncReferences).toHaveBeenCalledWith('service-web', [
      {
        mediaId: 'image-1',
        label: 'Servicio · Web y e-commerce',
        href: '/admin/servicios?servicio=web',
      },
    ])
  })

  it('clears the image reference when the image is removed', async () => {
    const { deps, media } = createDeps()
    await saveService(deps, {
      key: 'web',
      content: { ...WEB_CONTENT, imageMediaId: null },
    })
    expect(media.syncReferences).toHaveBeenCalledWith('service-web', [])
  })

  it('refuses an address another service uses', async () => {
    const { deps, services } = createDeps({ takenSlugs: ['web-y-ecommerce'] })
    const result = await saveService(deps, { key: 'web', content: WEB_CONTENT })
    expect(result).toEqual({ ok: false, error: { code: 'SLUG_TAKEN' } })
    expect(services.save).not.toHaveBeenCalled()
  })

  it('refuses an image that is no longer in the library', async () => {
    const { deps } = createDeps({ existingMedia: [] })
    const result = await saveService(deps, { key: 'web', content: WEB_CONTENT })
    expect(result).toEqual({ ok: false, error: { code: 'MEDIA_NOT_FOUND' } })
  })

  it('refuses too few key points and an unknown service', async () => {
    const { deps } = createDeps()
    expect(
      await saveService(deps, {
        key: 'web',
        content: { ...WEB_CONTENT, keyPoints: ['Uno'] },
      }),
    ).toEqual({ ok: false, error: { code: 'KEY_POINTS_COUNT' } })
    expect(
      await saveService(deps, { key: 'apps', content: WEB_CONTENT }),
    ).toEqual({ ok: false, error: { code: 'SERVICE_NOT_FOUND' } })
  })
})

describe('findServiceBySlug', () => {
  it('finds a service by its address', async () => {
    const { deps } = createDeps()
    expect((await findServiceBySlug(deps, 'web-y-ecommerce'))?.key).toBe('web')
    expect(await findServiceBySlug(deps, 'otro')).toBeNull()
  })
})
