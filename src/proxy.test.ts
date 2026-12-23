import { NextRequest } from 'next/server'

import { proxy } from './proxy'

const request = (path: string, bypass = false): NextRequest => {
  const next = new NextRequest(new URL(path, 'https://navike21.com'))
  if (bypass) next.cookies.set('navike21_sin_estado', '1')
  return next
}

const rewrittenTo = (response: Response): string | null =>
  response.headers.get('x-middleware-rewrite')

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('proxy · status screens', () => {
  it('shows the countdown at / and sends any other page to it', () => {
    // Arrange
    vi.stubEnv('SITE_MODE', 'coming_soon')
    vi.stubEnv('VERCEL_ENV', 'production')

    // Act
    const home = proxy(request('/'))
    const services = proxy(request('/servicios'))
    const privacy = proxy(request('/politica-de-privacidad'))

    // Assert
    expect(rewrittenTo(home)).toBe('https://navike21.com/en-construccion')
    expect(services.status).toBe(307)
    expect(services.headers.get('location')).toBe('https://navike21.com/')
    expect(rewrittenTo(privacy)).toBeNull()
    expect(privacy.status).toBe(200)
  })

  it('ignores the switch cookie in production', () => {
    // Arrange
    vi.stubEnv('SITE_MODE', 'coming_soon')
    vi.stubEnv('VERCEL_ENV', 'production')

    // Act
    const response = proxy(request('/servicios', true))

    // Assert
    expect(response.status).toBe(307)
  })

  it('shows the site as live in a preview when the switch is on', () => {
    // Arrange
    vi.stubEnv('SITE_MODE', 'coming_soon')
    vi.stubEnv('VERCEL_ENV', 'preview')

    // Act
    const home = proxy(request('/', true))
    const services = proxy(request('/servicios', true))
    const withoutSwitch = proxy(request('/servicios'))

    // Assert
    expect(rewrittenTo(home)).toBeNull()
    expect(services.status).toBe(200)
    expect(withoutSwitch.status).toBe(307)
  })

  it('hides maintenance too, and answers 503 without the switch', () => {
    // Arrange
    vi.stubEnv('SITE_MODE', 'maintenance')
    vi.stubEnv('VERCEL_ENV', 'preview')

    // Act
    const blocked = proxy(request('/servicios'))
    const open = proxy(request('/servicios', true))

    // Assert
    expect(blocked.status).toBe(503)
    expect(rewrittenTo(blocked)).toBe('https://navike21.com/mantenimiento')
    expect(open.status).toBe(200)
  })
})
