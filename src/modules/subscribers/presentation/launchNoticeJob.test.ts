import type * as LaunchNoticeUseCases from '../application/launchNoticeUseCases'
import {
  isLaunchDayRun,
  launchNoticeJob,
  runLaunchNotice,
} from './launchNoticeJob'

type UseCases = typeof LaunchNoticeUseCases

const LAUNCH_AT = new Date('2027-01-01T05:00:00Z')
const LAUNCH_MORNING = new Date('2027-01-01T14:00:00Z')

const mocks = vi.hoisted(() => ({
  send: vi.fn<UseCases['sendLaunchNotices']>(),
  scheduledAt: new Date('2027-01-01T14:00:00Z'),
}))

vi.mock('@vercel/schedules', () => ({
  handleSchedule:
    (handler: (metadata: { scheduledAt: Date }) => Promise<void>) =>
    async () => {
      await handler({ scheduledAt: mocks.scheduledAt })
      return new Response(null, { status: 200 })
    },
}))
vi.mock('../application/launchNoticeUseCases', () => ({
  sendLaunchNotices: mocks.send,
}))
vi.mock('../composition', () => ({
  getLaunchNoticeDeps: () => ({ launchAt: new Date('2027-01-01T05:00:00Z') }),
}))

const report = (sent: number, remaining: number) =>
  ({ ok: true, value: { sent, failed: 0, remaining } }) as const

describe('launch notice schedule', () => {
  beforeEach(() => {
    mocks.send.mockReset()
  })

  it('runs only on launch day', () => {
    // Arrange
    const nextYear = new Date('2028-01-01T14:00:00Z')

    // Act
    const today = isLaunchDayRun(LAUNCH_MORNING, LAUNCH_AT)

    // Assert
    expect(today).toBe(true)
    expect(isLaunchDayRun(nextYear, LAUNCH_AT)).toBe(false)
    expect(isLaunchDayRun(new Date('2026-12-31T14:00:00Z'), LAUNCH_AT)).toBe(
      false,
    )
  })

  it('sends batches until everyone has the notice', async () => {
    // Arrange
    mocks.send
      .mockResolvedValueOnce(report(25, 5))
      .mockResolvedValueOnce(report(5, 0))

    // Act
    const response = await launchNoticeJob(
      new Request('https://navike21.com/api/aviso-de-apertura', {
        method: 'POST',
      }),
    )

    // Assert
    expect(response.status).toBe(200)
    expect(mocks.send).toHaveBeenCalledTimes(2)
  })

  it('stops when a batch sends nothing', async () => {
    // Arrange
    mocks.send.mockResolvedValue(report(0, 3))

    // Act
    await runLaunchNotice(LAUNCH_MORNING)

    // Assert
    expect(mocks.send).toHaveBeenCalledTimes(1)
  })

  it('stops when the use case refuses', async () => {
    // Arrange
    mocks.send.mockResolvedValue({
      ok: false,
      error: { code: 'NOTHING_TO_SEND' },
    })

    // Act
    await runLaunchNotice(LAUNCH_MORNING)

    // Assert
    expect(mocks.send).toHaveBeenCalledTimes(1)
  })

  it('does nothing on a later year', async () => {
    // Act
    await runLaunchNotice(new Date('2028-01-01T14:00:00Z'))

    // Assert
    expect(mocks.send).not.toHaveBeenCalled()
  })
})
