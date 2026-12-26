import type * as LaunchNoticeUseCases from '../application/launchNoticeUseCases'
import { sendLaunchNoticeAction } from './launchNoticeActions'
import { launchNoticeMessage, launchNoticeProgress } from './launchNoticeLabels'

type UseCases = typeof LaunchNoticeUseCases

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn<(path: string) => void>(),
  send: vi.fn<UseCases['sendLaunchNotices']>(),
  requireUserManager: vi.fn<() => Promise<unknown>>(async () => ({
    role: 'admin',
  })),
}))

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('@modules/auth', () => ({
  requireUserManager: mocks.requireUserManager,
}))
vi.mock('../application/launchNoticeUseCases', () => ({
  sendLaunchNotices: mocks.send,
}))
vi.mock('../composition', () => ({ getLaunchNoticeDeps: () => ({}) }))

const run = () => sendLaunchNoticeAction({ status: 'idle' }, new FormData())

describe('launch notice action', () => {
  beforeEach(() => {
    mocks.send.mockReset()
    mocks.revalidatePath.mockReset()
  })

  it('checks that an admin asked for it', async () => {
    // Arrange
    mocks.send.mockResolvedValue({
      ok: true,
      value: { sent: 2, failed: 0, remaining: 0 },
    })

    // Act
    const state = await run()

    // Assert
    expect(mocks.requireUserManager).toHaveBeenCalled()
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/suscriptores')
    expect(state).toEqual({
      status: 'success',
      message: 'Enviamos el aviso a 2 personas.',
    })
  })

  it('explains that the notice waits for the launch', async () => {
    // Arrange
    mocks.send.mockResolvedValue({ ok: false, error: { code: 'NOT_LAUNCHED' } })

    // Act
    const state = await run()

    // Assert
    expect(state).toEqual({
      status: 'error',
      message:
        'El aviso se puede enviar desde el viernes 1 de enero a las 00:00 (hora de Lima).',
    })
  })

  it('reports a run where nothing went out as a problem', async () => {
    // Arrange
    mocks.send.mockResolvedValue({
      ok: true,
      value: { sent: 0, failed: 1, remaining: 1 },
    })

    // Act
    const state = await run()

    // Assert
    expect(state.status).toBe('error')
    expect(state.message).toBe(
      'No salió ningún aviso. 1 no salió: revisa el SMTP y vuelve a intentarlo. Falta 1 persona; vuelve a pulsar para enviar el siguiente grupo.',
    )
  })
})

describe('launch notice labels', () => {
  it('counts who already has the notice', () => {
    // Arrange
    const total = 1

    // Act
    const label = launchNoticeProgress(total, 0)

    // Assert
    expect(label).toBe('Aviso enviado a 0 de 1 persona.')
    expect(launchNoticeProgress(0, 0)).toBe(
      'Nadie se anotó en la lista de espera.',
    )
  })

  it('tells the admin to send the next group', () => {
    // Arrange
    const report = { sent: 25, failed: 2, remaining: 10 }

    // Act
    const message = launchNoticeMessage(report)

    // Assert
    expect(message).toBe(
      'Enviamos el aviso a 25 personas. 2 no salieron: revisa el SMTP y vuelve a intentarlo. Faltan 10 personas; vuelve a pulsar para enviar el siguiente grupo.',
    )
  })
})
