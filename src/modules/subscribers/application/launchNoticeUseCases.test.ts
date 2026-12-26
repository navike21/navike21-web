import type { LaunchNoticeRecipient } from '../domain/subscriber'
import type {
  LaunchNoticeSender,
  SubscriberRepository,
} from '../domain/subscriberPorts'
import {
  getLaunchNoticeStatus,
  sendLaunchNotices,
  type LaunchNoticeDeps,
} from './launchNoticeUseCases'

const LAUNCH_AT = new Date('2027-01-01T05:00:00Z')
const AFTER = new Date('2027-01-01T14:00:00Z')

const ANA: LaunchNoticeRecipient = {
  id: '6a1f2b3c-1111-4c3d-9a0a-0a1b2c3d4e5f',
  email: 'ana@gmail.com',
  name: null,
}
const LUIS: LaunchNoticeRecipient = {
  id: '7b2f3c4d-2222-4d4e-8b1b-1b2c3d4e5f60',
  email: 'luis@correo.com',
  name: 'Luis Rojas',
}

const pendingLaunchNotice = vi.fn<SubscriberRepository['pendingLaunchNotice']>()
const claimLaunchNotice = vi.fn<SubscriberRepository['claimLaunchNotice']>()
const releaseLaunchNotice = vi.fn<SubscriberRepository['releaseLaunchNotice']>()
const launchNoticeStatus = vi.fn<SubscriberRepository['launchNoticeStatus']>()
const send = vi.fn<LaunchNoticeSender['send']>()

const depsAt = (now: Date): LaunchNoticeDeps => ({
  subscribers: {
    add: async () => 'added',
    list: async () => [],
    count: async () => 0,
    countSince: async () => 0,
    delete: async () => true,
    launchNoticeStatus,
    pendingLaunchNotice,
    claimLaunchNotice,
    releaseLaunchNotice,
  },
  notices: { send },
  clock: () => now,
  launchAt: LAUNCH_AT,
})

describe('launch notice', () => {
  beforeEach(() => {
    pendingLaunchNotice.mockReset().mockResolvedValue([ANA, LUIS])
    claimLaunchNotice.mockReset().mockResolvedValue(true)
    releaseLaunchNotice.mockReset().mockResolvedValue()
    launchNoticeStatus.mockReset().mockResolvedValue({ total: 2, sent: 2 })
    send.mockReset().mockResolvedValue(true)
  })

  it('sends nothing before the launch', async () => {
    // Arrange
    const deps = depsAt(new Date('2026-12-31T23:00:00Z'))

    // Act
    const result = await sendLaunchNotices(deps)

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'NOT_LAUNCHED' } })
    expect(pendingLaunchNotice).not.toHaveBeenCalled()
    expect(send).not.toHaveBeenCalled()
  })

  it('writes to each person on their own, in batches of 25', async () => {
    // Arrange
    const deps = depsAt(AFTER)

    // Act
    const result = await sendLaunchNotices(deps)

    // Assert
    expect(pendingLaunchNotice).toHaveBeenCalledWith(25)
    expect(send).toHaveBeenNthCalledWith(1, ANA)
    expect(send).toHaveBeenNthCalledWith(2, LUIS)
    expect(claimLaunchNotice).toHaveBeenCalledWith(ANA.id, AFTER)
    expect(result).toEqual({
      ok: true,
      value: { sent: 2, failed: 0, remaining: 0 },
    })
  })

  it('skips a person that another run already took', async () => {
    // Arrange
    claimLaunchNotice.mockResolvedValueOnce(false)

    // Act
    const result = await sendLaunchNotices(depsAt(AFTER))

    // Assert
    expect(send).toHaveBeenCalledTimes(1)
    expect(send).toHaveBeenCalledWith(LUIS)
    expect(result.ok && result.value.sent).toBe(1)
  })

  it('releases a person whose email did not go out', async () => {
    // Arrange
    send.mockResolvedValueOnce(false).mockRejectedValueOnce(new Error('smtp'))
    launchNoticeStatus.mockResolvedValue({ total: 2, sent: 0 })

    // Act
    const result = await sendLaunchNotices(depsAt(AFTER))

    // Assert
    expect(releaseLaunchNotice).toHaveBeenCalledWith(ANA.id)
    expect(releaseLaunchNotice).toHaveBeenCalledWith(LUIS.id)
    expect(result).toEqual({
      ok: true,
      value: { sent: 0, failed: 2, remaining: 2 },
    })
  })

  it('says so when everyone already has the notice', async () => {
    // Arrange
    pendingLaunchNotice.mockResolvedValue([])

    // Act
    const result = await sendLaunchNotices(depsAt(AFTER))

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'NOTHING_TO_SEND' } })
  })

  it('reads how many already have the notice', async () => {
    // Arrange
    launchNoticeStatus.mockResolvedValue({ total: 5, sent: 3 })

    // Act
    const status = await getLaunchNoticeStatus(depsAt(AFTER))

    // Assert
    expect(status).toEqual({ total: 5, sent: 3 })
  })
})
