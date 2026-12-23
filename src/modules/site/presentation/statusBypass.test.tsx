import { render, screen } from '@testing-library/react'

import { ProvisionalHome } from './ProvisionalHome'
import { setStatusBypassAction } from './statusBypassActions'
import { StatusBypassToggle } from './StatusBypassToggle'

type CookieOptions = Record<string, unknown>

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn<() => Promise<unknown>>(async () => ({})),
  revalidatePath: vi.fn<(path: string, type?: string) => void>(),
  value: undefined as string | undefined,
  set: vi.fn<(name: string, value: string, options: CookieOptions) => void>(),
  delete: vi.fn<(name: string) => void>(),
}))

vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('@modules/settings', () => ({
  getSiteMode: async () => process.env['SITE_MODE'],
}))
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === 'navike21_sin_estado' && mocks.value !== undefined
        ? { name, value: mocks.value }
        : undefined,
    set: mocks.set,
    delete: mocks.delete,
  }),
}))

const form = (hide: boolean): FormData => {
  const data = new FormData()
  data.set('hide', String(hide))
  return data
}

beforeEach(() => {
  mocks.value = undefined
  vi.stubEnv('SITE_MODE', 'coming_soon')
  vi.stubEnv('VERCEL_ENV', 'preview')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('StatusBypassToggle', () => {
  it('offers to hide the status screen in a preview', async () => {
    // Act
    render(await StatusBypassToggle())

    // Assert
    expect(
      screen.getByRole('switch', { name: 'Ver la web sin pantalla de estado' }),
    ).toHaveAttribute('aria-checked', 'false')
    expect(screen.getByText('Hoy muestra En construcción')).toBeInTheDocument()
  })

  it('shows that it is on in this browser', async () => {
    // Arrange
    mocks.value = '1'
    vi.stubEnv('SITE_MODE', 'maintenance')

    // Act
    render(await StatusBypassToggle())

    // Assert
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText('Activado en este navegador')).toBeInTheDocument()
  })

  it('does not exist in production or when the site is open', async () => {
    // Arrange
    vi.stubEnv('VERCEL_ENV', 'production')
    const inProduction = await StatusBypassToggle()
    vi.stubEnv('VERCEL_ENV', 'preview')
    vi.stubEnv('SITE_MODE', 'live')

    // Act
    const whenLive = await StatusBypassToggle()

    // Assert
    expect(inProduction).toBeNull()
    expect(whenLive).toBeNull()
  })
})

describe('setStatusBypassAction', () => {
  it('sets the switch cookie for 30 days and clears it again', async () => {
    // Act
    await setStatusBypassAction(form(true))
    await setStatusBypassAction(form(false))

    // Assert
    expect(mocks.requireUser).toHaveBeenCalled()
    expect(mocks.set).toHaveBeenCalledWith(
      'navike21_sin_estado',
      '1',
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 2_592_000,
      }),
    )
    expect(mocks.delete).toHaveBeenCalledWith('navike21_sin_estado')
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin', 'layout')
  })

  it('does nothing in production', async () => {
    // Arrange
    vi.stubEnv('VERCEL_ENV', 'production')

    // Act
    await setStatusBypassAction(form(true))

    // Assert
    expect(mocks.set).not.toHaveBeenCalled()
  })
})

describe('ProvisionalHome', () => {
  it('says Inicio is coming and links the pages that exist', () => {
    // Act
    render(<ProvisionalHome />)

    // Assert
    expect(
      screen.getByRole('heading', {
        name: 'La página de Inicio todavía está en construcción.',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Servicios' })).toHaveAttribute(
      'href',
      '/servicios',
    )
    expect(screen.getByRole('link', { name: 'Proyectos' })).toHaveAttribute(
      'href',
      '/proyectos',
    )
  })
})
