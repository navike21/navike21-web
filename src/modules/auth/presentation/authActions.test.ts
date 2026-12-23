import type * as AuthUseCases from '../application/authUseCases'
import type { AuthDeps } from '../application/authUseCases'
import type { User } from '../domain/user'
import {
  changePasswordAction,
  completeAccountTokenAction,
  requestPasswordResetAction,
  signInAction,
  signOutAction,
} from './authActions'
import type * as CurrentSession from './currentSession'

const mocks = vi.hoisted(() => ({
  cookieSet: vi.fn<(name: string, value: string, options: unknown) => void>(),
  cookieDelete: vi.fn<(name: string) => void>(),
  redirect: vi.fn<(path: string) => never>((path) => {
    throw new Error(`REDIRECT:${path}`)
  }),
  useCases: {
    signIn: vi.fn<UseCases['signIn']>(),
    signOut: vi.fn<UseCases['signOut']>(),
    requestPasswordReset: vi.fn<UseCases['requestPasswordReset']>(),
    completeAccountToken: vi.fn<UseCases['completeAccountToken']>(),
    changePassword: vi.fn<UseCases['changePassword']>(),
  },
  session: {
    readSessionToken: vi.fn<Session['readSessionToken']>(),
    requireUser: vi.fn<Session['requireUser']>(),
    readClientIp: vi.fn<Session['readClientIp']>(async () => '203.0.113.7'),
    readSessionOrigin: vi.fn<Session['readSessionOrigin']>(async () => ({
      userAgent: 'Firefox',
      city: 'Lima',
    })),
  },
}))

vi.mock('next/headers', () => ({
  cookies: async () => ({ set: mocks.cookieSet, delete: mocks.cookieDelete }),
}))
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }))
vi.mock('../application/authUseCases', () => mocks.useCases)
vi.mock('../composition', () => ({
  ADMIN_ROUTES: { signIn: '/admin/iniciar-sesion' },
  getAuthDeps: (): Partial<AuthDeps> => ({}),
  hashClientIp: (ip: string) => `ip:${ip}`,
}))
vi.mock('./currentSession', () => mocks.session)

type UseCases = typeof AuthUseCases
type Session = typeof CurrentSession

const USER: User = {
  id: 'user-1',
  email: 'ivan@navike21.com',
  name: 'José Iván',
  role: 'admin',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-01T00:00:00Z'),
}

const IDLE = { status: 'idle' } as const

const formData = (values: Record<string, string>): FormData => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

describe('authActions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('signInAction', () => {
    it('returns field errors for an invalid form', async () => {
      // Arrange
      const data = formData({ email: 'nope', password: '' })

      // Act
      const state = await signInAction(IDLE, data)

      // Assert
      expect(state.status).toBe('error')
      expect(state.fieldErrors).toMatchObject({
        email: 'Escribe un correo válido.',
      })
      expect(mocks.useCases.signIn).not.toHaveBeenCalled()
    })

    it('shows a generic message when the credentials do not match', async () => {
      // Arrange
      mocks.useCases.signIn.mockResolvedValueOnce({
        ok: false,
        error: { code: 'INVALID_CREDENTIALS' },
      })

      // Act
      const state = await signInAction(
        IDLE,
        formData({ email: 'ivan@navike21.com', password: 'secret' }),
      )

      // Assert
      expect(state).toEqual({
        status: 'error',
        message: 'El correo o la contraseña no coinciden.',
      })
    })

    it('sets the session cookie and redirects to the requested admin page', async () => {
      // Arrange
      const expiresAt = new Date('2027-01-13T00:00:00Z')
      mocks.useCases.signIn.mockResolvedValueOnce({
        ok: true,
        value: { token: 'session-token', expiresAt },
      })
      const data = formData({
        email: 'ivan@navike21.com',
        password: 'secret',
        next: '/admin/usuarios',
      })

      // Act
      const act = signInAction(IDLE, data)

      // Assert
      await expect(act).rejects.toThrow('REDIRECT:/admin/usuarios')
      expect(mocks.useCases.signIn).toHaveBeenCalledWith(
        {},
        expect.objectContaining({ ipHash: 'ip:203.0.113.7' }),
      )
      expect(mocks.cookieSet).toHaveBeenCalledWith(
        'n21_session',
        'session-token',
        expect.objectContaining({
          httpOnly: true,
          sameSite: 'lax',
          expires: expiresAt,
        }),
      )
    })
  })

  describe('signOutAction', () => {
    it('deletes the session and the cookie, then goes to sign in', async () => {
      // Arrange
      mocks.session.readSessionToken.mockResolvedValueOnce('session-token')

      // Act
      const act = signOutAction()

      // Assert
      await expect(act).rejects.toThrow('REDIRECT:/admin/iniciar-sesion')
      expect(mocks.useCases.signOut).toHaveBeenCalledWith({}, 'session-token')
      expect(mocks.cookieDelete).toHaveBeenCalledWith('n21_session')
    })
  })

  describe('requestPasswordResetAction', () => {
    it('answers the same way whether or not the email exists', async () => {
      // Arrange
      const data = formData({ email: 'who@navike21.com' })

      // Act
      const state = await requestPasswordResetAction(IDLE, data)

      // Assert
      expect(state.status).toBe('success')
      expect(mocks.useCases.requestPasswordReset).toHaveBeenCalledWith(
        {},
        'who@navike21.com',
      )
    })
  })

  describe('completeAccountTokenAction', () => {
    it('explains that an expired link must be requested again', async () => {
      // Arrange
      mocks.useCases.completeAccountToken.mockResolvedValueOnce({
        ok: false,
        error: { code: 'INVALID_TOKEN' },
      })
      const data = formData({
        token: 'abc',
        purpose: 'password_reset',
        password: 'a-long-password',
        confirmation: 'a-long-password',
      })

      // Act
      const state = await completeAccountTokenAction(IDLE, data)

      // Assert
      expect(state.message).toBe(
        'El enlace venció o ya se usó. Pide uno nuevo para continuar.',
      )
    })

    it('redirects to sign in once the password is saved', async () => {
      // Arrange
      mocks.useCases.completeAccountToken.mockResolvedValueOnce({
        ok: true,
        value: undefined,
      })
      const data = formData({
        token: 'abc',
        purpose: 'invitation',
        password: 'a-long-password',
        confirmation: 'a-long-password',
      })

      // Act
      const act = completeAccountTokenAction(IDLE, data)

      // Assert
      await expect(act).rejects.toThrow(
        'REDIRECT:/admin/iniciar-sesion?listo=1',
      )
    })
  })

  describe('changePasswordAction', () => {
    it('changes the password of the signed-in user', async () => {
      // Arrange
      mocks.session.requireUser.mockResolvedValueOnce(USER)
      mocks.session.readSessionToken.mockResolvedValueOnce('session-token')
      mocks.useCases.changePassword.mockResolvedValueOnce({
        ok: true,
        value: undefined,
      })
      const data = formData({
        currentPassword: 'old-password',
        newPassword: 'a-brand-new-password',
        confirmation: 'a-brand-new-password',
      })

      // Act
      const state = await changePasswordAction(IDLE, data)

      // Assert
      expect(state.status).toBe('success')
      expect(mocks.useCases.changePassword).toHaveBeenCalledWith(
        {},
        {
          userId: 'user-1',
          currentSessionToken: 'session-token',
          currentPassword: 'old-password',
          newPassword: 'a-brand-new-password',
        },
      )
    })

    it('returns field errors when the confirmation does not match', async () => {
      // Arrange
      mocks.session.requireUser.mockResolvedValueOnce(USER)
      const data = formData({
        currentPassword: 'old-password',
        newPassword: 'a-brand-new-password',
        confirmation: 'something-else-here',
      })

      // Act
      const state = await changePasswordAction(IDLE, data)

      // Assert
      expect(state.fieldErrors).toEqual({
        confirmation: 'Las contraseñas no coinciden.',
      })
    })
  })
})
