import type * as AccountUseCases from '../application/accountUseCases'
import type { AuthDeps } from '../application/authUseCases'
import type { User } from '../domain/user'
import {
  closeSessionAction,
  confirmEmailChangeAction,
  saveProfileAction,
} from './accountActions'
import type * as CurrentSession from './currentSession'

type UseCases = typeof AccountUseCases
type Session = typeof CurrentSession

const user: User = {
  id: 'user-1',
  email: 'ivan@navike21.com',
  name: 'José Iván',
  role: 'admin',
  status: 'active',
  lastSignInAt: null,
  createdAt: new Date('2026-12-14T00:00:00Z'),
}

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn<(path: string, type?: string) => void>(),
  useCases: {
    updateProfile: vi.fn<UseCases['updateProfile']>(),
    closeOwnSession: vi.fn<UseCases['closeOwnSession']>(),
    confirmEmailChange: vi.fn<UseCases['confirmEmailChange']>(),
  },
  session: {
    requireUser: vi.fn<Session['requireUser']>(),
    readSessionToken: vi.fn<Session['readSessionToken']>(async () => 'token'),
  },
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('../application/accountUseCases', () => mocks.useCases)
vi.mock('../composition', () => ({
  ADMIN_ROUTES: { account: '/admin/mi-cuenta' },
  getAuthDeps: (): Partial<AuthDeps> => ({}),
}))
vi.mock('./currentSession', () => mocks.session)

const IDLE = { status: 'idle' } as const

const form = (values: Record<string, string>): FormData => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

describe('accountActions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.session.requireUser.mockResolvedValue(user)
  })

  it('checks the profile fields before saving', async () => {
    // Arrange
    const data = form({ name: ' ', email: 'no-es-correo' })

    // Act
    const state = await saveProfileAction(IDLE, data)

    // Assert
    expect(state.fieldErrors).toEqual({
      name: 'Escribe tu nombre.',
      email: 'Escribe un correo válido.',
    })
    expect(mocks.useCases.updateProfile).not.toHaveBeenCalled()
  })

  it('says where the confirmation link went', async () => {
    // Arrange
    mocks.useCases.updateProfile.mockResolvedValueOnce({
      ok: true,
      value: { pendingEmail: 'nuevo@navike21.com' },
    })

    // Act
    const state = await saveProfileAction(
      IDLE,
      form({ name: 'José Iván', email: 'nuevo@navike21.com' }),
    )

    // Assert
    expect(state.status).toBe('success')
    expect(state.message).toContain('nuevo@navike21.com')
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin', 'layout')
  })

  it('confirms a plain save and reports a taken email', async () => {
    // Arrange
    mocks.useCases.updateProfile
      .mockResolvedValueOnce({ ok: true, value: { pendingEmail: null } })
      .mockResolvedValueOnce({ ok: false, error: { code: 'EMAIL_TAKEN' } })
    const data = form({ name: 'José Iván', email: 'ivan@navike21.com' })

    // Act
    const saved = await saveProfileAction(IDLE, data)
    const taken = await saveProfileAction(IDLE, data)

    // Assert
    expect(saved).toEqual({
      status: 'success',
      message: 'Guardamos tu perfil.',
    })
    expect(taken).toEqual({
      status: 'error',
      message: 'Ese correo ya lo usa otra cuenta del gestor.',
    })
  })

  it('closes a session of the signed-in user', async () => {
    // Arrange
    mocks.useCases.closeOwnSession.mockResolvedValueOnce({
      ok: true,
      value: undefined,
    })

    // Act
    const state = await closeSessionAction(IDLE, form({ sessionId: 'abc' }))

    // Assert
    expect(mocks.useCases.closeOwnSession).toHaveBeenCalledWith(
      {},
      { userId: 'user-1', sessionId: 'abc', currentToken: 'token' },
    )
    expect(state.status).toBe('success')
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/mi-cuenta')
  })

  it('rejects a close without a session and an already closed one', async () => {
    // Arrange
    mocks.useCases.closeOwnSession.mockResolvedValueOnce({
      ok: false,
      error: { code: 'SESSION_NOT_FOUND' },
    })

    // Act
    const empty = await closeSessionAction(IDLE, form({}))
    const gone = await closeSessionAction(IDLE, form({ sessionId: 'abc' }))

    // Assert
    expect(empty.status).toBe('error')
    expect(gone.message).toBe('Esa sesión ya estaba cerrada.')
  })

  it('confirms a new email from its link', async () => {
    // Arrange
    mocks.useCases.confirmEmailChange
      .mockResolvedValueOnce({ ok: true, value: 'nuevo@navike21.com' })
      .mockResolvedValueOnce({ ok: false, error: { code: 'INVALID_TOKEN' } })

    // Act
    const done = await confirmEmailChangeAction(IDLE, form({ token: 'abc' }))
    const used = await confirmEmailChangeAction(IDLE, form({ token: 'abc' }))
    const missing = await confirmEmailChangeAction(IDLE, form({}))

    // Assert
    expect(done.message).toContain('nuevo@navike21.com')
    expect(used.status).toBe('error')
    expect(missing.status).toBe('error')
  })
})
