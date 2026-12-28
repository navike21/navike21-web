import type { ContactMessage } from '../domain/message'
import type {
  ContactNotifier,
  MessageCounts,
  MessageRepository,
} from '../domain/messagePorts'
import {
  countNewMessages,
  deleteMessage,
  purgeExpiredMessages,
  listInbox,
  openMessage,
  setMessageStatus,
  submitContactMessage,
  type ContactDeps,
  type SubmitMessageInput,
} from './contactUseCases'

const NOW = new Date('2026-12-19T14:24:00Z')

const buildMessage = (
  overrides: Partial<ContactMessage> = {},
): ContactMessage => ({
  id: 'message-1',
  name: 'María Ríos',
  email: 'maria@gmail.com',
  phone: null,
  services: ['web'],
  body: 'Quiero vender por internet.',
  page: '/proyectos',
  status: 'new',
  autoReplySent: false,
  privacyAcceptedAt: NOW,
  createdAt: NOW,
  updatedAt: NOW,
  ...overrides,
})

const COUNTS: MessageCounts = { new: 2, all: 5, replied: 1, archived: 3 }

const INPUT: SubmitMessageInput = {
  name: 'María Ríos',
  contact: { kind: 'email', email: 'maria@gmail.com' },
  services: ['web'],
  body: 'Quiero vender por internet.',
  page: '/proyectos',
  ipHash: 'hash-1',
}

const createDeps = ({
  stored = buildMessage(),
  recent = 0,
  autoReplyOk = true,
}: {
  readonly stored?: ContactMessage | null
  readonly recent?: number
  readonly autoReplyOk?: boolean
} = {}) => {
  const messages = {
    create: vi.fn<MessageRepository['create']>(async (input) =>
      buildMessage({ ...input, id: 'message-2' }),
    ),
    findById: vi.fn<MessageRepository['findById']>(async () => stored),
    list: vi.fn<MessageRepository['list']>(async () =>
      stored ? [stored] : [],
    ),
    counts: vi.fn<MessageRepository['counts']>(async () => COUNTS),
    setStatus: vi.fn<MessageRepository['setStatus']>(async () => undefined),
    markAutoReplySent: vi.fn<MessageRepository['markAutoReplySent']>(
      async () => undefined,
    ),
    countSince: vi.fn<MessageRepository['countSince']>(async () => recent),
    delete: vi.fn<MessageRepository['delete']>(async () => stored !== null),
    deleteReceivedBefore: vi.fn<MessageRepository['deleteReceivedBefore']>(
      async () => 3,
    ),
  } satisfies MessageRepository
  const notifier = {
    notifyTeam: vi.fn<ContactNotifier['notifyTeam']>(async () => true),
    sendAutoReply: vi.fn<ContactNotifier['sendAutoReply']>(
      async () => autoReplyOk,
    ),
  } satisfies ContactNotifier
  const deps: ContactDeps = { messages, notifier, clock: () => NOW }
  return { deps, messages, notifier }
}

describe('submitting a contact message', () => {
  it('saves it, tells the team and confirms receipt by email', async () => {
    // Arrange
    const { deps, messages, notifier } = createDeps()

    // Act
    const result = await submitContactMessage(deps, INPUT)

    // Assert
    expect(messages.countSince).toHaveBeenCalledWith(
      'hash-1',
      new Date('2026-12-19T13:24:00Z'),
    )
    expect(messages.create).toHaveBeenCalledWith({
      name: 'María Ríos',
      email: 'maria@gmail.com',
      phone: null,
      services: ['web'],
      body: 'Quiero vender por internet.',
      page: '/proyectos',
      privacyAcceptedAt: NOW,
      ipHash: 'hash-1',
      createdAt: NOW,
    })
    expect(notifier.notifyTeam).toHaveBeenCalledTimes(1)
    expect(messages.markAutoReplySent).toHaveBeenCalledWith('message-2')
    expect(result).toMatchObject({ ok: true, value: { autoReplySent: true } })
  })

  it('sends no confirmation to someone who left only a phone', async () => {
    // Arrange
    const { deps, notifier, messages } = createDeps()
    const input: SubmitMessageInput = {
      ...INPUT,
      contact: { kind: 'phone', phone: '+51987654321' },
    }

    // Act
    const result = await submitContactMessage(deps, input)

    // Assert
    expect(messages.create).toHaveBeenCalledWith(
      expect.objectContaining({ email: null, phone: '+51987654321' }),
    )
    expect(notifier.sendAutoReply).not.toHaveBeenCalled()
    expect(result).toMatchObject({ ok: true, value: { autoReplySent: false } })
  })

  it('keeps the message when the confirmation email fails', async () => {
    // Arrange
    const { deps, messages } = createDeps({ autoReplyOk: false })

    // Act
    const result = await submitContactMessage(deps, INPUT)

    // Assert
    expect(result.ok).toBe(true)
    expect(messages.markAutoReplySent).not.toHaveBeenCalled()
  })

  it('stops a sixth message from the same connection within an hour', async () => {
    // Arrange
    const { deps, messages } = createDeps({ recent: 5 })

    // Act
    const result = await submitContactMessage(deps, INPUT)

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'TOO_MANY_MESSAGES' } })
    expect(messages.create).not.toHaveBeenCalled()
  })
})

describe('the inbox', () => {
  it('lists messages with the counts of every tab', async () => {
    // Arrange
    const { deps, messages } = createDeps()

    // Act
    const inbox = await listInbox(deps, { filter: 'new', search: 'maría' })

    // Assert
    expect(messages.list).toHaveBeenCalledWith({
      filter: 'new',
      search: 'maría',
    })
    expect(inbox.counts).toBe(COUNTS)
    expect(inbox.messages).toHaveLength(1)
    expect(await countNewMessages(deps)).toBe(2)
  })

  it('marks a new message as read when it is opened', async () => {
    // Arrange
    const { deps, messages } = createDeps()

    // Act
    const opened = await openMessage(deps, 'message-1')

    // Assert
    expect(messages.setStatus).toHaveBeenCalledWith('message-1', 'read')
    expect(opened?.status).toBe('read')
  })

  it('leaves a replied message as it is when opened', async () => {
    // Arrange
    const { deps, messages } = createDeps({
      stored: buildMessage({ status: 'replied' }),
    })

    // Act
    const opened = await openMessage(deps, 'message-1')

    // Assert
    expect(messages.setStatus).not.toHaveBeenCalled()
    expect(opened?.status).toBe('replied')
  })

  it('changes the status of a message that exists', async () => {
    // Arrange
    const { deps, messages } = createDeps()

    // Act
    const saved = await setMessageStatus(deps, {
      id: 'message-1',
      status: 'archived',
    })

    // Assert
    expect(saved.ok).toBe(true)
    expect(messages.setStatus).toHaveBeenCalledWith('message-1', 'archived')
  })

  it('reports a message that no longer exists', async () => {
    // Arrange
    const { deps } = createDeps({ stored: null })

    // Act
    const saved = await setMessageStatus(deps, {
      id: 'gone',
      status: 'replied',
    })
    const opened = await openMessage(deps, 'gone')

    // Assert
    expect(saved).toEqual({ ok: false, error: { code: 'MESSAGE_NOT_FOUND' } })
    expect(opened).toBeNull()
  })
})

describe('deleting a message', () => {
  it('removes it for good', async () => {
    // Arrange
    const { deps, messages } = createDeps()

    // Act
    const result = await deleteMessage(deps, 'message-1')

    // Assert
    expect(result).toEqual({ ok: true, value: undefined })
    expect(messages.delete).toHaveBeenCalledWith('message-1')
  })

  it('reports a message that no longer exists', async () => {
    // Arrange
    const { deps } = createDeps({ stored: null })

    // Act
    const result = await deleteMessage(deps, 'gone')

    // Assert
    expect(result).toEqual({ ok: false, error: { code: 'MESSAGE_NOT_FOUND' } })
  })
})

describe('purging expired messages', () => {
  it('deletes what arrived more than two years ago', async () => {
    // Arrange
    const { deps, messages } = createDeps()

    // Act
    const deleted = await purgeExpiredMessages(deps)

    // Assert
    expect(deleted).toBe(3)
    expect(messages.deleteReceivedBefore).toHaveBeenCalledWith(
      new Date('2024-12-19T14:24:00Z'),
    )
  })
})
