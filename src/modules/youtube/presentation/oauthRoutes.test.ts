// @vitest-environment node
// Set-Cookie is a response header browsers hide; the route runs on Node.

import { err, ok } from '@shared/domain'

import type * as ConnectionUseCases from '../application/connectionUseCases'
import { finishYouTubeConnection, startYouTubeConnection } from './oauthRoutes'

type UseCases = typeof ConnectionUseCases

const mocks = vi.hoisted(() => ({
  session: vi.fn<() => Promise<unknown>>(),
  configured: vi.fn<() => boolean>(() => true),
  complete: vi.fn<UseCases['completeConnection']>(),
  authorizationUrl: vi.fn<
    (request: {
      redirectUri: string
      state: string
      codeChallenge: string
    }) => URL
  >(() => new URL('https://accounts.google.com/o/oauth2/v2/auth?x=1')),
}))

vi.mock('@modules/auth', () => ({ getCurrentSession: mocks.session }))
vi.mock('../application/connectionUseCases', () => ({
  canManageConnection: (actor: { role: string }) => actor.role === 'admin',
  completeConnection: mocks.complete,
}))
vi.mock('../composition', () => ({
  YOUTUBE_ADMIN_PATH: '/admin/youtube',
  isYouTubeConfigured: mocks.configured,
  getConnectionDeps: () => ({
    api: { authorizationUrl: mocks.authorizationUrl },
  }),
}))

const ADMIN = { user: { id: 'admin-1', role: 'admin' } }
const ORIGIN = 'https://develop.navike21.com'

const noticeOf = (response: Response) =>
  new URL(response.headers.get('location') ?? '').searchParams.get('youtube')

const startAndReadCookie = async () => {
  const response = await startYouTubeConnection(
    new Request(`${ORIGIN}/admin/youtube/conectar`),
  )
  const cookie = response.headers.get('set-cookie') ?? ''
  const value = cookie.split(';')[0] ?? ''
  const state = value.split('=')[1]?.split('.')[0] ?? ''
  return { response, cookie, value, state }
}

describe('starting the connection', () => {
  beforeEach(() => {
    mocks.session.mockResolvedValue(ADMIN)
    mocks.configured.mockReturnValue(true)
    mocks.complete.mockReset()
  })

  it('sends an administrator to Google with a state cookie', async () => {
    // Act
    const { response, cookie } = await startAndReadCookie()

    // Assert
    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toContain('accounts.google.com')
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('Path=/api/youtube/oauth/callback')
    expect(mocks.authorizationUrl).toHaveBeenCalledWith(
      expect.objectContaining({
        redirectUri: `${ORIGIN}/api/youtube/oauth/callback`,
      }),
    )
  })

  it('sends others back to the screen', async () => {
    // Arrange
    mocks.session.mockResolvedValueOnce({ user: { id: 'e', role: 'editor' } })
    mocks.configured.mockReturnValueOnce(false)

    // Act
    const editor = await startYouTubeConnection(
      new Request(`${ORIGIN}/admin/youtube/conectar`),
    )
    const missingEnv = await startYouTubeConnection(
      new Request(`${ORIGIN}/admin/youtube/conectar`),
    )

    // Assert
    expect(noticeOf(editor)).toBe('sin-permiso')
    expect(noticeOf(missingEnv)).toBe('sin-configurar')
  })
})

const callback = (query: string, cookie = '') =>
  new Request(`${ORIGIN}/api/youtube/oauth/callback?${query}`, {
    headers: cookie ? { cookie } : {},
  })

describe('Google callback', () => {
  beforeEach(() => {
    mocks.session.mockResolvedValue(ADMIN)
    mocks.configured.mockReturnValue(true)
    mocks.complete.mockReset()
  })

  it('saves the connection when the state matches', async () => {
    // Arrange
    const { value, state } = await startAndReadCookie()
    mocks.complete.mockResolvedValueOnce(ok({ id: 'UC1', title: 'navike21' }))

    // Act
    const response = await finishYouTubeConnection(
      callback(`code=abc&state=${state}`, `other=1; ${value}`),
    )

    // Assert
    expect(noticeOf(response)).toBe('conectado')
    expect(response.headers.get('set-cookie')).toContain('Max-Age=0')
    expect(mocks.complete).toHaveBeenCalledWith(
      expect.anything(),
      ADMIN.user,
      expect.objectContaining({
        code: 'abc',
        redirectUri: `${ORIGIN}/api/youtube/oauth/callback`,
      }),
    )
  })

  it('refuses a missing or different state', async () => {
    // Arrange
    const { value } = await startAndReadCookie()

    // Act
    const different = await finishYouTubeConnection(
      callback('code=abc&state=other', value),
    )
    const noCookie = await finishYouTubeConnection(callback('code=abc&state=x'))

    // Assert
    expect(noticeOf(different)).toBe('vencido')
    expect(noticeOf(noCookie)).toBe('vencido')
    expect(mocks.complete).not.toHaveBeenCalled()
  })

  it('handles a cancel, a lost session, missing variables and Google errors', async () => {
    // Arrange
    const { value, state } = await startAndReadCookie()
    const validCallback = callback(`code=abc&state=${state}`, value)
    mocks.session.mockResolvedValueOnce(null)
    mocks.complete.mockResolvedValueOnce(err({ code: 'NO_REFRESH_TOKEN' }))

    // Act
    const cancelled = await finishYouTubeConnection(
      callback('error=access_denied'),
    )
    const signedOut = await finishYouTubeConnection(validCallback.clone())
    const googleError = await finishYouTubeConnection(validCallback.clone())
    mocks.configured.mockReturnValueOnce(false)
    const missingEnv = await finishYouTubeConnection(validCallback.clone())

    // Assert
    expect(noticeOf(cancelled)).toBe('cancelado')
    expect(noticeOf(signedOut)).toBe('sin-permiso')
    expect(noticeOf(googleError)).toBe('sin-token')
    expect(noticeOf(missingEnv)).toBe('sin-configurar')
  })
})
