import type {
  SettingsMedia,
  SiteSettingsRepository,
  SiteStatusRepository,
} from '../domain/settingsPorts'
import { DEFAULT_SITE_SETTINGS } from '../domain/siteSettings'
import { tidyStatus } from '../domain/siteStatus'
import {
  createModeReader,
  listStatusChanges,
  loadSiteSettings,
  loadSiteStatus,
  saveSiteSettings,
  saveSiteStatus,
  type SettingsDeps,
} from './settingsUseCases'

const NOW = new Date('2026-12-23T14:00:00Z')
const ADMIN = { id: 'admin-1', role: 'admin' } as const

const createDeps = () => {
  const status = {
    find: vi.fn<SiteStatusRepository['find']>(async () => null),
    save: vi.fn<SiteStatusRepository['save']>(async () => undefined),
    recentChanges: vi.fn<SiteStatusRepository['recentChanges']>(async () => []),
  } satisfies SiteStatusRepository
  const settings = {
    find: vi.fn<SiteSettingsRepository['find']>(async () => null),
    save: vi.fn<SiteSettingsRepository['save']>(async () => undefined),
  } satisfies SiteSettingsRepository
  const media = {
    findExisting: vi.fn<SettingsMedia['findExisting']>(
      async (ids) => new Set(ids.filter((id) => id !== 'gone')),
    ),
    syncShareImage: vi.fn<SettingsMedia['syncShareImage']>(
      async () => undefined,
    ),
  } satisfies SettingsMedia
  const deps: SettingsDeps = { status, settings, media, clock: () => NOW }
  return { deps, status, settings, media }
}

describe('site settings', () => {
  it('reads what was saved, or null before the first save', async () => {
    // Arrange
    const { deps, settings } = createDeps()

    // Act
    const saved = await loadSiteSettings(deps)

    // Assert
    expect(saved).toBeNull()
    expect(settings.find).toHaveBeenCalled()
  })

  it('saves tidy settings and keeps the share image as in use', async () => {
    // Arrange
    const { deps, settings, media } = createDeps()

    // Act
    const result = await saveSiteSettings(deps, ADMIN, {
      ...DEFAULT_SITE_SETTINGS,
      contactEmail: '  Hola@Navike21.com ',
      shareImageId: 'img-1',
    })

    // Assert
    expect(result.ok).toBe(true)
    expect(settings.save).toHaveBeenCalledWith(
      expect.objectContaining({
        contactEmail: 'hola@navike21.com',
        shareImageId: 'img-1',
      }),
      'admin-1',
    )
    expect(media.syncShareImage).toHaveBeenCalledWith('img-1')
  })

  it('refuses editors, broken fields and a deleted image', async () => {
    // Arrange
    const { deps, settings } = createDeps()

    // Act
    const editor = await saveSiteSettings(
      deps,
      { id: 'editor-1', role: 'editor' },
      DEFAULT_SITE_SETTINGS,
    )
    const invalid = await saveSiteSettings(deps, ADMIN, {
      ...DEFAULT_SITE_SETTINGS,
      city: '',
    })
    const gone = await saveSiteSettings(deps, ADMIN, {
      ...DEFAULT_SITE_SETTINGS,
      shareImageId: 'gone',
    })

    // Assert
    expect(editor).toEqual({ ok: false, error: { code: 'FORBIDDEN' } })
    expect(invalid).toEqual({
      ok: false,
      error: { code: 'INVALID', problems: { city: 'REQUIRED' } },
    })
    expect(gone).toEqual({ ok: false, error: { code: 'MEDIA_NOT_FOUND' } })
    expect(settings.save).not.toHaveBeenCalled()
  })
})

describe('site status', () => {
  it('drops the return time outside maintenance', () => {
    // Act & Assert
    expect(
      tidyStatus({ mode: 'live', maintenanceUntil: NOW }).maintenanceUntil,
    ).toBeNull()
    expect(
      tidyStatus({ mode: 'maintenance', maintenanceUntil: NOW })
        .maintenanceUntil,
    ).toBe(NOW)
  })

  it('reads the saved status and its last five changes', async () => {
    // Arrange
    const { deps, status } = createDeps()

    // Act
    await loadSiteStatus(deps)
    await listStatusChanges(deps)

    // Assert
    expect(status.find).toHaveBeenCalled()
    expect(status.recentChanges).toHaveBeenCalledWith(5)
  })

  it('lets only an administrator save, with a future return time', async () => {
    // Arrange
    const { deps, status } = createDeps()
    const later = new Date('2026-12-24T03:00:00Z')

    // Act
    const editor = await saveSiteStatus(
      deps,
      { id: 'editor-1', role: 'editor' },
      { mode: 'live', maintenanceUntil: null },
    )
    const past = await saveSiteStatus(deps, ADMIN, {
      mode: 'maintenance',
      maintenanceUntil: new Date('2026-12-23T13:00:00Z'),
    })
    const saved = await saveSiteStatus(deps, ADMIN, {
      mode: 'maintenance',
      maintenanceUntil: later,
    })

    // Assert
    expect(editor).toEqual({ ok: false, error: { code: 'FORBIDDEN' } })
    expect(past).toEqual({ ok: false, error: { code: 'UNTIL_IN_PAST' } })
    expect(saved.ok).toBe(true)
    expect(status.save).toHaveBeenCalledTimes(1)
    expect(status.save).toHaveBeenCalledWith(
      { mode: 'maintenance', maintenanceUntil: later },
      'admin-1',
    )
  })
})

const setup = (read: () => Promise<'live' | 'maintenance' | null>) => {
  let clock = 0
  const reader = createModeReader({
    read: vi.fn<() => Promise<'live' | 'maintenance' | null>>(read),
    fallback: () => 'coming_soon',
    now: () => clock,
    ttlMs: 30_000,
  })
  return {
    reader,
    tick: (ms: number) => {
      clock += ms
    },
  }
}

describe('createModeReader', () => {
  it('waits for the database only the first time', async () => {
    // Arrange
    const read = vi.fn<() => Promise<'live' | null>>(async () => 'live')
    const reader = createModeReader({
      read,
      fallback: () => 'coming_soon',
      now: () => 0,
      ttlMs: 30_000,
    })

    // Act
    const first = await reader()
    const second = await reader()

    // Assert
    expect([first, second]).toEqual(['live', 'live'])
    expect(read).toHaveBeenCalledTimes(1)
  })

  it('answers with the last mode while it refreshes a stale one', async () => {
    // Arrange
    let saved: 'live' | 'maintenance' = 'live'
    const { reader, tick } = setup(async () => saved)
    await reader()
    saved = 'maintenance'
    tick(31_000)
    const waitUntil = vi.fn<(promise: Promise<unknown>) => void>()

    // Act
    const stale = await reader(waitUntil)
    await waitUntil.mock.calls[0]?.[0]
    const fresh = await reader()

    // Assert
    expect(stale).toBe('live')
    expect(fresh).toBe('maintenance')
  })

  it('uses SITE_MODE when nothing is saved or the database fails', async () => {
    // Arrange
    const empty = setup(async () => null)
    const broken = setup(async () => {
      throw new Error('Neon is asleep')
    })

    // Act & Assert
    expect(await empty.reader()).toBe('coming_soon')
    expect(await broken.reader()).toBe('coming_soon')
  })

  it('keeps the last good mode when a refresh fails', async () => {
    // Arrange
    let fail = false
    const { reader, tick } = setup(async () => {
      if (fail) throw new Error('timeout')
      return 'maintenance'
    })
    await reader()
    fail = true
    tick(31_000)
    const waitUntil = vi.fn<(promise: Promise<unknown>) => void>()

    // Act
    await reader(waitUntil)
    await waitUntil.mock.calls[0]?.[0]

    // Assert
    expect(await reader()).toBe('maintenance')
  })
})
