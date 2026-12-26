import type { Subscriber } from '../domain/subscriber'
import type { SubscriberRepository } from '../domain/subscriberPorts'
import {
  deleteSubscriber,
  joinWaitlist,
  listSubscribers,
  type SubscriberDeps,
} from './subscriberUseCases'

const NOW = new Date('2026-12-20T01:00:00Z')

const SUBSCRIBER: Subscriber = {
  id: '6a1f2b3c-1111-4c3d-9a0a-0a1b2c3d4e5f',
  email: 'ana@gmail.com',
  name: null,
  source: 'coming_soon',
  consentAt: NOW,
  createdAt: NOW,
}

const add = vi.fn<SubscriberRepository['add']>()
const countSince = vi.fn<SubscriberRepository['countSince']>()
const remove = vi.fn<SubscriberRepository['delete']>()

const repository = ({
  saved = 'added',
  recent = 0,
}: {
  readonly saved?: 'added' | 'exists'
  readonly recent?: number
} = {}): SubscriberRepository => {
  add.mockReset().mockResolvedValue(saved)
  countSince.mockReset().mockResolvedValue(recent)
  remove.mockReset().mockResolvedValue(true)
  return {
    add,
    countSince,
    delete: remove,
    list: async () => [SUBSCRIBER],
    count: async () => 1,
    launchNoticeStatus: async () => ({ total: 1, sent: 0 }),
    pendingLaunchNotice: async () => [],
    claimLaunchNotice: async () => true,
    releaseLaunchNotice: async () => undefined,
  }
}

const depsWith = (subscribers: SubscriberRepository): SubscriberDeps => ({
  subscribers,
  clock: () => NOW,
})

const INPUT = {
  email: 'ana@gmail.com',
  source: 'coming_soon',
  ipHash: 'hash',
} as const

describe('join waitlist', () => {
  it('saves the email with the consent time', async () => {
    // Arrange
    const subscribers = repository()

    // Act
    const result = await joinWaitlist(depsWith(subscribers), INPUT)

    // Assert
    expect(result).toEqual({ ok: true, value: 'joined' })
    expect(add).toHaveBeenCalledWith({
      email: 'ana@gmail.com',
      name: null,
      source: 'coming_soon',
      consentAt: NOW,
      createdAt: NOW,
      ipHash: 'hash',
    })
  })

  it('treats a repeated email as already on the list', async () => {
    // Arrange
    const subscribers = repository({ saved: 'exists' })

    // Act
    const result = await joinWaitlist(depsWith(subscribers), INPUT)

    // Assert
    expect(result).toEqual({ ok: true, value: 'already_joined' })
  })

  it('stops a connection that signs up too often within an hour', async () => {
    // Arrange
    const subscribers = repository({ recent: 5 })

    // Act
    const result = await joinWaitlist(depsWith(subscribers), INPUT)

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'TOO_MANY_SIGNUPS' } })
    expect(countSince).toHaveBeenCalledWith(
      'hash',
      new Date('2026-12-20T00:00:00Z'),
    )
    expect(add).not.toHaveBeenCalled()
  })
})

describe('list subscribers', () => {
  it('returns the page and the total count', async () => {
    // Arrange
    const subscribers = repository()

    // Act
    const result = await listSubscribers(depsWith(subscribers), { search: '' })

    // Assert
    expect(result).toEqual({ subscribers: [SUBSCRIBER], total: 1 })
  })
})

describe('delete subscriber', () => {
  it('removes the email for good', async () => {
    // Arrange
    const subscribers = repository()

    // Act
    const result = await deleteSubscriber(depsWith(subscribers), SUBSCRIBER.id)

    // Assert
    expect(result).toEqual({ ok: true, value: undefined })
    expect(remove).toHaveBeenCalledWith(SUBSCRIBER.id)
  })

  it('reports an email that is no longer there', async () => {
    // Arrange
    const subscribers = repository()
    remove.mockResolvedValue(false)

    // Act
    const result = await deleteSubscriber(depsWith(subscribers), SUBSCRIBER.id)

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: 'SUBSCRIBER_NOT_FOUND' },
    })
  })
})
