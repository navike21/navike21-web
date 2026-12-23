import type { FormState } from '@shared/ui'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { saveSiteStatus } from '../application/settingsUseCases'
import type { SiteStatus, SiteStatusChange } from '../domain/siteStatus'
import { saveSiteStatusAction } from './settingsActions'
import { SiteSettingsScreen } from './SiteSettingsScreen'
import { fromLimaInput, limaLabel, toLimaInput } from './siteStatusLabels'

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn<() => Promise<{ id: string; role: string }>>(),
  requireUserManager: vi.fn<() => Promise<unknown>>(async () => ({})),
  revalidatePath: vi.fn<(path: string, type?: string) => void>(),
  loadSiteStatus: vi.fn<() => Promise<SiteStatus | null>>(),
  listStatusChanges: vi.fn<() => Promise<readonly SiteStatusChange[]>>(),
  saveSiteStatus: vi.fn<typeof saveSiteStatus>(),
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('@modules/auth', () => ({
  requireUser: mocks.requireUser,
  requireUserManager: mocks.requireUserManager,
}))
vi.mock('../composition', () => ({ getSettingsDeps: () => ({}) }))
vi.mock('../application/settingsUseCases', () => ({
  SETTINGS_ADMIN_PATH: '/admin/ajustes',
  loadSiteStatus: mocks.loadSiteStatus,
  listStatusChanges: mocks.listStatusChanges,
  saveSiteStatus: mocks.saveSiteStatus,
}))

const CHANGED_AT = new Date('2026-12-23T13:56:00Z')

const form = (values: Record<string, string>): FormData => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

const IDLE: FormState = { status: 'idle' }

beforeEach(() => {
  mocks.requireUser.mockResolvedValue({ id: 'admin-1', role: 'admin' })
  mocks.loadSiteStatus.mockResolvedValue(null)
  mocks.listStatusChanges.mockResolvedValue([])
  mocks.saveSiteStatus.mockResolvedValue({ ok: true, value: undefined })
  vi.stubEnv('SITE_MODE', 'coming_soon')
  vi.stubEnv('VERCEL_ENV', 'preview')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('Lima time helpers', () => {
  it('turns a typed Lima time into a Date and back', () => {
    // Act
    const date = fromLimaInput('2026-12-24T03:00')

    // Assert
    expect(date.toISOString()).toBe('2026-12-24T08:00:00.000Z')
    expect(toLimaInput(date)).toBe('2026-12-24T03:00')
    expect(toLimaInput(null)).toBe('')
    expect(limaLabel(CHANGED_AT)).toMatch(/23 dic/)
  })
})

describe('saveSiteStatusAction', () => {
  it('saves maintenance with its return time in Lima', async () => {
    // Act
    const state = await saveSiteStatusAction(
      IDLE,
      form({ mode: 'maintenance', maintenanceUntil: '2026-12-24T03:00' }),
    )

    // Assert
    expect(state.status).toBe('success')
    expect(mocks.saveSiteStatus).toHaveBeenCalledWith(
      {},
      { id: 'admin-1', role: 'admin' },
      {
        mode: 'maintenance',
        maintenanceUntil: new Date('2026-12-24T08:00:00Z'),
      },
    )
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('refuses an unknown mode and explains a refused save', async () => {
    // Arrange
    mocks.saveSiteStatus.mockResolvedValue({
      ok: false,
      error: { code: 'FORBIDDEN' },
    })

    // Act
    const unknown = await saveSiteStatusAction(
      IDLE,
      form({ mode: 'apagado', maintenanceUntil: '' }),
    )
    const forbidden = await saveSiteStatusAction(
      IDLE,
      form({ mode: 'live', maintenanceUntil: '' }),
    )

    // Assert
    expect(unknown).toEqual({
      status: 'error',
      message: 'Elige un estado válido.',
    })
    expect(forbidden).toEqual({
      status: 'error',
      message: 'Solo una persona administradora cambia el estado del sitio.',
    })
  })
})

describe('SiteSettingsScreen', () => {
  it('says the Vercel variable decides while nothing is saved', async () => {
    // Act
    render(await SiteSettingsScreen())

    // Assert
    expect(mocks.requireUserManager).toHaveBeenCalled()
    expect(
      screen.getByText(/Hoy: En construcción\. Nadie lo ha guardado aún aquí/),
    ).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /En construcción/ })).toBeChecked()
    expect(
      screen.getByRole('button', { name: 'Guardar estado' }),
    ).toBeDisabled()
  })

  it('shows who saved the status and the last changes', async () => {
    // Arrange
    mocks.loadSiteStatus.mockResolvedValue({
      mode: 'maintenance',
      maintenanceUntil: new Date('2026-12-24T08:00:00Z'),
      updatedAt: CHANGED_AT,
      updatedBy: 'José Iván',
    })
    mocks.listStatusChanges.mockResolvedValue([
      {
        mode: 'maintenance',
        maintenanceUntil: null,
        changedAt: CHANGED_AT,
        changedBy: null,
      },
    ])

    // Act
    render(await SiteSettingsScreen())

    // Assert
    expect(screen.getByText(/Guardado por José Iván/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Hora de regreso/)).toHaveValue(
      '2026-12-24T03:00',
    )
    expect(
      screen.getByText(/Mantenimiento · Cuenta eliminada/),
    ).toBeInTheDocument()
  })

  it('asks before changing the site and saves the new mode', async () => {
    // Arrange
    const user = userEvent.setup()
    render(await SiteSettingsScreen())

    // Act
    await user.click(screen.getByRole('radio', { name: /Normal/ }))
    await user.click(screen.getByRole('button', { name: 'Guardar estado' }))
    const dialog = screen.getByRole('dialog', {
      name: '¿Cambiar la web a Normal?',
    })
    expect(
      within(dialog).getByText(
        'Esto cambia solo este ambiente; producción sigue igual.',
      ),
    ).toBeInTheDocument()
    await user.click(
      within(dialog).getByRole('button', { name: 'Sí, cambiar' }),
    )

    // Assert
    await waitFor(() =>
      expect(mocks.saveSiteStatus).toHaveBeenCalledWith(
        {},
        { id: 'admin-1', role: 'admin' },
        { mode: 'live', maintenanceUntil: null },
      ),
    )
  })

  it('warns that production changes what everyone sees, and shows a refusal', async () => {
    // Arrange
    vi.stubEnv('VERCEL_ENV', 'production')
    mocks.saveSiteStatus.mockResolvedValue({
      ok: false,
      error: { code: 'UNTIL_IN_PAST' },
    })
    const user = userEvent.setup()
    render(await SiteSettingsScreen())

    // Act
    await user.click(screen.getByRole('radio', { name: /Mantenimiento/ }))
    await user.type(
      screen.getByLabelText(/Hora de regreso/),
      '2026-12-01T03:00',
    )
    await user.click(screen.getByRole('button', { name: 'Guardar estado' }))
    const dialog = screen.getByRole('dialog', {
      name: '¿Cambiar la web a Mantenimiento?',
    })
    await user.click(
      within(dialog).getByRole('button', { name: 'Sí, cambiar' }),
    )

    // Assert
    expect(
      within(dialog).getByText(
        'Esto cambia lo que ve todo el público en navike21.com.',
      ),
    ).toBeInTheDocument()
    expect(
      await within(dialog).findByText(/La hora de regreso ya pasó/),
    ).toBeInTheDocument()
  })
})
