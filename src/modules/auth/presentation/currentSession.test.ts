import type * as React from 'react'

import type { ValidatedSession } from '../application/authUseCases'
import type { User } from '../domain/user'
import {
  getCurrentSession,
  readClientIp,
  readSessionOrigin,
  requireUser,
  requireUserManager,
} from './currentSession'

const editor: User = {
  id: 'user-2',
  email: 'ana@navike21.com',
  name: 'Ana Rojas',
  role: 'editor',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
}

const mocks = vi.hoisted(() => ({
  cookieValue: { current: undefined as string | undefined },
  headerValues: { current: new Map<string, string>() },
  validateSession:
    vi.fn<(deps: unknown, token: string) => Promise<ValidatedSession | null>>(),
  redirect: vi.fn<(path: string) => never>((path) => {
    throw new Error(`REDIRECT:${path}`)
  }),
}))

vi.mock('react', async (importOriginal) => ({
  ...(await importOriginal<typeof React>()),
  cache: <T>(fn: T): T => fn,
}))
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () =>
      mocks.cookieValue.current === undefined
        ? undefined
        : { value: mocks.cookieValue.current },
  }),
  headers: async () => ({
    get: (name: string) => mocks.headerValues.current.get(name) ?? null,
  }),
}))
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }))
vi.mock('../application/authUseCases', () => ({
  validateSession: mocks.validateSession,
}))
vi.mock('../composition', () => ({
  ADMIN_ROUTES: { signIn: '/admin/iniciar-sesion' },
  getAuthDeps: () => ({}),
}))

describe('currentSession', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.cookieValue.current = undefined
    mocks.headerValues.current = new Map()
  })

  it('returns null without a session cookie', async () => {
    // Arrange
    mocks.cookieValue.current = undefined

    // Act
    const session = await getCurrentSession()

    // Assert
    expect(session).toBeNull()
    expect(mocks.validateSession).not.toHaveBeenCalled()
  })

  it('sends a visitor without a session to sign in', async () => {
    // Arrange
    mocks.cookieValue.current = 'expired'
    mocks.validateSession.mockResolvedValueOnce(null)

    // Act
    const act = requireUser()

    // Assert
    await expect(act).rejects.toThrow('REDIRECT:/admin/iniciar-sesion')
  })

  it('sends an editor away from user management', async () => {
    // Arrange
    mocks.cookieValue.current = 'token'
    mocks.validateSession.mockResolvedValueOnce({
      user: editor,
      expiresAt: new Date('2027-01-01T00:00:00Z'),
      renewed: false,
    })

    // Act
    const act = requireUserManager()

    // Assert
    await expect(act).rejects.toThrow('REDIRECT:/admin')
  })

  it('reads the first forwarded IP', async () => {
    // Arrange
    mocks.headerValues.current = new Map([
      ['x-forwarded-for', '203.0.113.7, 10.0.0.1'],
    ])

    // Act
    const ip = await readClientIp()

    // Assert
    expect(ip).toBe('203.0.113.7')
  })

  it('falls back to unknown when no IP header exists', async () => {
    // Arrange
    mocks.headerValues.current = new Map()

    // Act
    const ip = await readClientIp()

    // Assert
    expect(ip).toBe('unknown')
  })

  it('keeps the browser and the decoded city, and no IP', async () => {
    // Arrange
    mocks.headerValues.current = new Map([
      ['user-agent', `Mozilla/5.0 ${'x'.repeat(400)}`],
      ['x-vercel-ip-city', 'San%20Isidro'],
      ['x-forwarded-for', '203.0.113.7'],
    ])

    // Act
    const origin = await readSessionOrigin()

    // Assert
    expect(origin.city).toBe('San Isidro')
    expect(origin.userAgent).toHaveLength(300)
    expect(JSON.stringify(origin)).not.toContain('203.0.113.7')
  })

  it('leaves the origin empty when the headers are missing or broken', async () => {
    // Arrange
    mocks.headerValues.current = new Map([['x-vercel-ip-city', '%E0%A4%A']])

    // Act
    const origin = await readSessionOrigin()

    // Assert
    expect(origin).toEqual({ userAgent: null, city: null })
  })
})
