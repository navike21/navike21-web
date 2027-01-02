import type * as SubscriberUseCases from '../application/subscriberUseCases'
import { joinWaitlistAction } from './waitlistActions'

type UseCases = typeof SubscriberUseCases

const NOW = Date.parse('2026-12-20T01:00:00Z')

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn<(path: string) => void>(),
  join: vi.fn<UseCases['joinWaitlist']>(),
  isBot: vi.fn<() => Promise<boolean>>(async () => false),
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('next/headers', () => ({
  headers: async () => ({
    get: (name: string) => (name === 'x-real-ip' ? '203.0.113.7' : null),
  }),
}))
vi.mock('@shared/infrastructure/security', () => ({
  isBotRequest: mocks.isBot,
}))
vi.mock('../application/subscriberUseCases', () => ({
  joinWaitlist: mocks.join,
}))
vi.mock('../composition', () => ({
  getSubscriberDeps: () => ({}),
  hashVisitorIp: (ip: string) => `hash:${ip}`,
}))

const formOf = (fields: Record<string, string>): FormData => {
  const formData = new FormData()
  for (const [key, value] of Object.entries(fields)) formData.set(key, value)
  return formData
}

const submit = (fields: Record<string, string>) =>
  joinWaitlistAction(
    { status: 'idle' },
    formOf({ startedAt: String(NOW - 5000), ...fields }),
  )

describe('join waitlist action', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('saves the email and confirms the launch day', async () => {
    // Arrange
    mocks.join.mockResolvedValue({ ok: true, value: 'joined' })

    // Act
    const state = await submit({ email: ' Ana@Gmail.com ' })

    // Assert
    expect(mocks.join).toHaveBeenCalledWith(
      {},
      {
        email: 'ana@gmail.com',
        source: 'coming_soon',
        ipHash: 'hash:203.0.113.7',
      },
    )
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/suscriptores')
    expect(state).toEqual({
      status: 'success',
      message: 'Listo, te avisaremos el viernes 1 de enero.',
    })
  })

  it('pretends to join and saves nothing when BotID sees a bot', async () => {
    // Arrange
    mocks.isBot.mockResolvedValueOnce(true)

    // Act
    const state = await submit({ email: 'ana@gmail.com' })

    // Assert
    expect(state.status).toBe('success')
    expect(mocks.join).not.toHaveBeenCalled()
  })

  it('tells a repeated email that it is already on the list', async () => {
    // Arrange
    mocks.join.mockResolvedValue({ ok: true, value: 'already_joined' })

    // Act
    const state = await submit({ email: 'ana@gmail.com' })

    // Assert
    expect(state.message).toBe(
      'Este correo ya está en la lista. Te avisaremos el 1 de enero.',
    )
  })

  it.each([
    ['', 'Escribe tu correo para avisarte.'],
    [
      'ana@gmail',
      'Falta el final del correo, por ejemplo nombre@tunegocio.com.',
    ],
  ])('explains what is wrong with %j', async (email, message) => {
    // Arrange
    mocks.join.mockClear()

    // Act
    const state = await submit({ email })

    // Assert
    expect(state).toEqual({ status: 'error', fieldErrors: { email: message } })
    expect(mocks.join).not.toHaveBeenCalled()
  })

  it('answers a bot as if it worked without saving anything', async () => {
    // Arrange
    mocks.join.mockClear()

    // Act
    const state = await submit({ email: 'bot@spam.com', website: 'x' })

    // Assert
    expect(state.status).toBe('success')
    expect(mocks.join).not.toHaveBeenCalled()
  })

  it.each([
    [
      'too many sign-ups',
      () =>
        mocks.join.mockResolvedValue({
          ok: false,
          error: { code: 'TOO_MANY_SIGNUPS' },
        }),
    ],
    ['a database error', () => mocks.join.mockRejectedValue(new Error('down'))],
  ])('asks to try later after %s', async (_case, arrange) => {
    // Arrange
    arrange()

    // Act
    const state = await submit({ email: 'ana@gmail.com' })

    // Assert
    expect(state).toEqual({
      status: 'error',
      fieldErrors: {
        email:
          'No pudimos guardar tu correo. Inténtalo de nuevo en unos minutos.',
      },
    })
  })
})
