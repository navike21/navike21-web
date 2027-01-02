import type * as ContactUseCases from '../application/contactUseCases'
import type { ContactMessage } from '../domain/message'
import {
  deleteMessageAction,
  sendContactMessageAction,
  setMessageStatusAction,
} from './contactActions'

type UseCases = typeof ContactUseCases

const MESSAGE_ID = '2a6f3d2c-1111-4c3d-9a0a-0a1b2c3d4e5f'
const NOW = Date.parse('2026-12-19T14:24:00Z')

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn<(path: string, type?: string) => void>(),
  requireUser: vi.fn<() => Promise<unknown>>(async () => ({})),
  submit: vi.fn<UseCases['submitContactMessage']>(),
  setStatus: vi.fn<UseCases['setMessageStatus']>(),
  remove: vi.fn<UseCases['deleteMessage']>(),
  redirect: vi.fn<(path: string) => never>(),
  forwarded: vi.fn<() => string | null>(() => '203.0.113.7, 10.0.0.1'),
  isBot: vi.fn<() => Promise<boolean>>(async () => false),
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('next/headers', () => ({
  headers: async () => ({
    get: (name: string) =>
      name === 'x-forwarded-for' ? mocks.forwarded() : null,
  }),
}))
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }))
vi.mock('@shared/infrastructure/security', () => ({
  isBotRequest: mocks.isBot,
}))
vi.mock('@modules/auth', () => ({
  requireUser: mocks.requireUser,
  canManageUsers: (role: unknown) => role === 'admin',
}))
vi.mock('../application/contactUseCases', () => ({
  submitContactMessage: mocks.submit,
  setMessageStatus: mocks.setStatus,
  deleteMessage: mocks.remove,
}))
vi.mock('../composition', () => ({
  getContactDeps: () => ({}),
  hashSenderIp: (ip: string) => `hash:${ip}`,
}))

const formOf = (fields: Record<string, string>): FormData => {
  const formData = new FormData()
  for (const [key, value] of Object.entries(fields)) formData.set(key, value)
  return formData
}

const VALID = {
  name: 'María Ríos',
  contact: '+51 987 654 321',
  service: 'design',
  body: 'Necesito un logo y una web sencilla.',
  privacy: 'on',
  page: '/proyectos',
  website: '',
  startedAt: String(NOW - 60_000),
}

const IDLE = { status: 'idle' } as const

const SAVED: ContactMessage = {
  id: 'message-1',
  name: 'María Ríos',
  email: null,
  phone: '+51987654321',
  services: ['design'],
  body: 'Necesito un logo y una web sencilla.',
  page: '/proyectos',
  status: 'new',
  autoReplySent: false,
  privacyAcceptedAt: new Date(NOW),
  createdAt: new Date(NOW),
  updatedAt: new Date(NOW),
}

describe('contact form action', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] })
    mocks.submit.mockResolvedValue({ ok: true, value: SAVED })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('saves a valid message and thanks the person by first name', async () => {
    // Arrange
    const formData = formOf(VALID)

    // Act
    const state = await sendContactMessageAction(IDLE, formData)

    // Assert
    expect(mocks.submit).toHaveBeenCalledWith(
      {},
      {
        name: 'María Ríos',
        contact: { kind: 'phone', phone: '+51987654321' },
        services: ['design'],
        body: 'Necesito un logo y una web sencilla.',
        page: '/proyectos',
        ipHash: 'hash:203.0.113.7',
      },
    )
    expect(state).toEqual({
      status: 'success',
      message: '¡Gracias, María! Recibimos tu mensaje y te respondemos pronto.',
    })
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/mensajes')
  })

  it('takes several answers and drops "Aún no lo sé" next to another one', async () => {
    // Arrange
    const formData = formOf(VALID)
    formData.append('service', 'unsure')
    formData.append('service', 'web')

    // Act
    await sendContactMessageAction(IDLE, formData)

    // Assert
    expect(mocks.submit).toHaveBeenCalledWith(
      {},
      expect.objectContaining({ services: ['web', 'design'] }),
    )
  })

  it('asks what the person needs when nothing is picked', async () => {
    // Arrange
    const formData = formOf(VALID)
    formData.delete('service')

    // Act
    const state = await sendContactMessageAction(IDLE, formData)

    // Assert
    expect(state.fieldErrors?.['service']).toBe('Elige qué necesitas.')
    expect(mocks.submit).not.toHaveBeenCalled()
  })

  it('marks each field that is missing or wrong', async () => {
    // Arrange
    const formData = formOf({
      ...VALID,
      name: ' ',
      contact: 'llámame',
      body: 'Hola',
      privacy: '',
      page: 'https://otro.com',
    })

    // Act
    const state = await sendContactMessageAction(IDLE, formData)

    // Assert
    expect(state.status).toBe('error')
    expect(state.fieldErrors).toEqual({
      name: 'Escribe tu nombre.',
      contact: 'Escribe un correo o un número de WhatsApp válido.',
      body: 'Cuéntanos un poco más de tu proyecto.',
      privacy: 'Acepta la política de privacidad para enviar.',
    })
    expect(mocks.submit).not.toHaveBeenCalled()
  })

  it('asks for a contact when the field is empty', async () => {
    // Arrange
    const formData = formOf({ ...VALID, contact: '' })

    // Act
    const state = await sendContactMessageAction(IDLE, formData)

    // Assert
    expect(state.fieldErrors?.['contact']).toBe(
      'Déjanos tu correo o tu WhatsApp.',
    )
  })

  it('pretends to succeed for a bot that fills the hidden field or is too fast', async () => {
    // Arrange
    const filled = formOf({ ...VALID, website: 'spam.com' })
    const tooFast = formOf({ ...VALID, startedAt: String(NOW - 1000) })

    // Act
    const states = [
      await sendContactMessageAction(IDLE, filled),
      await sendContactMessageAction(IDLE, tooFast),
    ]

    // Assert
    expect(states.map((state) => state.status)).toEqual(['success', 'success'])
    expect(mocks.submit).not.toHaveBeenCalled()
  })

  it('pretends to succeed and saves nothing when BotID sees a bot', async () => {
    // Arrange
    mocks.isBot.mockResolvedValueOnce(true)

    // Act
    const state = await sendContactMessageAction(
      { status: 'idle' },
      formOf(VALID),
    )

    // Assert
    expect(state.status).toBe('success')
    expect(mocks.submit).not.toHaveBeenCalled()
  })

  it('explains the hourly limit and offers WhatsApp', async () => {
    // Arrange
    mocks.submit.mockResolvedValue({
      ok: false,
      error: { code: 'TOO_MANY_MESSAGES' },
    })
    mocks.forwarded.mockReturnValueOnce(null)

    // Act
    const state = await sendContactMessageAction(IDLE, formOf(VALID))

    // Assert
    expect(state.status).toBe('error')
    expect(state.message).toContain('WhatsApp')
    expect(mocks.submit).toHaveBeenCalledWith(
      {},
      expect.objectContaining({ ipHash: 'hash:unknown' }),
    )
  })
})

describe('message status action', () => {
  it('changes the status for a signed-in user', async () => {
    // Arrange
    mocks.setStatus.mockResolvedValue({ ok: true, value: undefined })

    // Act
    await setMessageStatusAction(formOf({ id: MESSAGE_ID, status: 'replied' }))

    // Assert
    expect(mocks.requireUser).toHaveBeenCalled()
    expect(mocks.setStatus).toHaveBeenCalledWith(
      {},
      { id: MESSAGE_ID, status: 'replied' },
    )
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin', 'layout')
  })

  it('ignores a request with an unknown status', async () => {
    // Arrange
    const formData = formOf({ id: MESSAGE_ID, status: 'deleted' })

    // Act
    await setMessageStatusAction(formData)

    // Assert
    expect(mocks.setStatus).not.toHaveBeenCalled()
  })
})

describe('delete message action', () => {
  it('lets an admin delete it and goes back to the inbox', async () => {
    // Arrange
    mocks.requireUser.mockResolvedValueOnce({ role: 'admin' })
    mocks.remove.mockResolvedValueOnce({ ok: true, value: undefined })

    // Act
    await deleteMessageAction(IDLE, formOf({ id: MESSAGE_ID }))

    // Assert
    expect(mocks.remove).toHaveBeenCalledWith({}, MESSAGE_ID)
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin', 'layout')
    expect(mocks.redirect).toHaveBeenCalledWith('/admin/mensajes')
  })

  it('refuses an editor', async () => {
    // Arrange
    mocks.requireUser.mockResolvedValueOnce({ role: 'editor' })
    mocks.remove.mockClear()

    // Act
    const state = await deleteMessageAction(IDLE, formOf({ id: MESSAGE_ID }))

    // Assert
    expect(state).toEqual({
      status: 'error',
      message: 'Solo un admin puede borrar mensajes.',
    })
    expect(mocks.remove).not.toHaveBeenCalled()
  })

  it('rejects an invalid id', async () => {
    // Arrange
    mocks.requireUser.mockResolvedValueOnce({ role: 'admin' })

    // Act
    const state = await deleteMessageAction(IDLE, formOf({ id: 'nope' }))

    // Assert
    expect(state).toEqual({ status: 'error', message: 'Mensaje inválido.' })
  })

  it('says when the message is already gone', async () => {
    // Arrange
    mocks.requireUser.mockResolvedValueOnce({ role: 'admin' })
    mocks.remove.mockResolvedValueOnce({
      ok: false,
      error: { code: 'MESSAGE_NOT_FOUND' },
    })

    // Act
    const state = await deleteMessageAction(IDLE, formOf({ id: MESSAGE_ID }))

    // Assert
    expect(state).toEqual({
      status: 'error',
      message: 'Ese mensaje ya no existe.',
    })
  })
})
