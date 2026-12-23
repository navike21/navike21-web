import type { SiteMode } from '@shared/infrastructure/config'
import { NextRequest } from 'next/server'

import { proxy } from './proxy'

const mocks = vi.hoisted(() => ({
  getSiteMode:
    vi.fn<
      (waitUntil?: (promise: Promise<unknown>) => void) => Promise<SiteMode>
    >(),
}))

vi.mock('@modules/settings', () => ({ getSiteMode: mocks.getSiteMode }))

const backgroundWork = vi.fn<(promise: Promise<unknown>) => void>()
const event = { waitUntil: backgroundWork }

const request = (path: string, bypass = false): NextRequest => {
  const next = new NextRequest(new URL(path, 'https://navike21.com'))
  if (bypass) next.cookies.set('navike21_sin_estado', '1')
  return next
}

const run = (path: string, bypass = false) =>
  Promise.resolve(proxy(request(path, bypass), event))

const rewrittenTo = (response: Response): string | null =>
  response.headers.get('x-middleware-rewrite')

beforeEach(() => {
  mocks.getSiteMode.mockResolvedValue('coming_soon')
  vi.stubEnv('VERCEL_ENV', 'production')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('proxy · status screens', () => {
  it('shows the countdown at / and sends any other page to it', async () => {
    // Act
    const home = await run('/')
    const services = await run('/servicios')
    const privacy = await run('/politica-de-privacidad')

    // Assert
    expect(rewrittenTo(home)).toBe('https://navike21.com/en-construccion')
    expect(services.status).toBe(307)
    expect(services.headers.get('location')).toBe('https://navike21.com/')
    expect(rewrittenTo(privacy)).toBeNull()
    expect(privacy.status).toBe(200)
  })

  it('lets the saved status refresh in the background', async () => {
    // Arrange
    mocks.getSiteMode.mockImplementation(async (waitUntil) => {
      waitUntil?.(Promise.resolve())
      return 'live'
    })

    // Act
    const services = await run('/servicios')

    // Assert
    expect(services.status).toBe(200)
    expect(backgroundWork).toHaveBeenCalled()
  })

  it('ignores the switch cookie in production', async () => {
    // Act
    const response = await run('/servicios', true)

    // Assert
    expect(response.status).toBe(307)
  })

  it('shows the site as live in a preview when the switch is on', async () => {
    // Arrange
    vi.stubEnv('VERCEL_ENV', 'preview')

    // Act
    const home = await run('/', true)
    const services = await run('/servicios', true)
    const withoutSwitch = await run('/servicios')

    // Assert
    expect(rewrittenTo(home)).toBeNull()
    expect(services.status).toBe(200)
    expect(withoutSwitch.status).toBe(307)
  })

  it('hides maintenance too, and answers 503 without the switch', async () => {
    // Arrange
    mocks.getSiteMode.mockResolvedValue('maintenance')
    vi.stubEnv('VERCEL_ENV', 'preview')

    // Act
    const blocked = await run('/servicios')
    const open = await run('/servicios', true)

    // Assert
    expect(blocked.status).toBe(503)
    expect(rewrittenTo(blocked)).toBe('https://navike21.com/mantenimiento')
    expect(open.status).toBe(200)
  })

  it('never asks for the status in the gestor', async () => {
    // Act
    const response = await run('/admin/iniciar-sesion')

    // Assert
    expect(response.status).toBe(200)
    expect(mocks.getSiteMode).not.toHaveBeenCalled()
  })
})
