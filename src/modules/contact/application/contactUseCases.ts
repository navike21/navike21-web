import { err, HOUR_MS, ok, type Clock, type Result } from '@shared/domain'

import {
  MESSAGE_LIMITS,
  retentionCutoff,
  type ContactMessage,
  type ContactPoint,
  type MessageStatus,
  type ServiceInterest,
} from '../domain/message'
import type { ContactError } from '../domain/messageErrors'
import type {
  ContactNotifier,
  MessageCounts,
  MessageQuery,
  MessageRepository,
} from '../domain/messagePorts'

export type ContactDeps = {
  readonly messages: MessageRepository
  readonly notifier: ContactNotifier
  readonly clock: Clock
}

export type SubmitMessageInput = {
  readonly name: string
  readonly contact: ContactPoint
  readonly services: readonly ServiceInterest[]
  readonly body: string
  readonly page: string
  readonly ipHash: string
}

const withEmail = (
  message: ContactMessage,
): (ContactMessage & { readonly email: string }) | null =>
  message.email === null ? null : { ...message, email: message.email }

/**
 * Saves the message first, so nothing is lost if the mail server fails;
 * then tells the team and, when the person left an email, confirms receipt.
 */
export const submitContactMessage = async (
  deps: ContactDeps,
  input: SubmitMessageInput,
): Promise<Result<ContactMessage, ContactError>> => {
  const now = deps.clock()
  const recent = await deps.messages.countSince(
    input.ipHash,
    new Date(now.getTime() - HOUR_MS),
  )
  if (recent >= MESSAGE_LIMITS.perWindow) {
    return err({ code: 'TOO_MANY_MESSAGES' })
  }

  const message = await deps.messages.create({
    name: input.name,
    email: input.contact.kind === 'email' ? input.contact.email : null,
    phone: input.contact.kind === 'phone' ? input.contact.phone : null,
    services: input.services,
    body: input.body,
    page: input.page,
    privacyAcceptedAt: now,
    ipHash: input.ipHash,
    createdAt: now,
  })

  await deps.notifier.notifyTeam(message)
  const recipient = withEmail(message)
  if (recipient && (await deps.notifier.sendAutoReply(recipient))) {
    await deps.messages.markAutoReplySent(message.id)
    return ok({ ...message, autoReplySent: true })
  }
  return ok(message)
}

export type Inbox = {
  readonly messages: readonly ContactMessage[]
  readonly counts: MessageCounts
}

export const listInbox = async (
  deps: Pick<ContactDeps, 'messages'>,
  query: MessageQuery,
): Promise<Inbox> => {
  const [messages, counts] = await Promise.all([
    deps.messages.list(query),
    deps.messages.counts(),
  ])
  return { messages, counts }
}

/** Opening a new message marks it as read. */
export const openMessage = async (
  deps: Pick<ContactDeps, 'messages'>,
  id: string,
): Promise<ContactMessage | null> => {
  const message = await deps.messages.findById(id)
  if (message?.status !== 'new') return message
  await deps.messages.setStatus(id, 'read')
  return { ...message, status: 'read' }
}

export const setMessageStatus = async (
  deps: Pick<ContactDeps, 'messages'>,
  input: { readonly id: string; readonly status: MessageStatus },
): Promise<Result<void, ContactError>> => {
  const message = await deps.messages.findById(input.id)
  if (!message) return err({ code: 'MESSAGE_NOT_FOUND' })
  await deps.messages.setStatus(message.id, input.status)
  return ok(undefined)
}

/** Removes the message for good: retention ends or the person asks. */
export const deleteMessage = async (
  deps: Pick<ContactDeps, 'messages'>,
  id: string,
): Promise<Result<void, ContactError>> =>
  (await deps.messages.delete(id))
    ? ok(undefined)
    : err({ code: 'MESSAGE_NOT_FOUND' })

/** Runs every day: deletes the messages that passed the policy's two years. */
export const purgeExpiredMessages = async (
  deps: Pick<ContactDeps, 'messages' | 'clock'>,
): Promise<number> =>
  deps.messages.deleteReceivedBefore(retentionCutoff(deps.clock()))

export const countNewMessages = async (
  deps: Pick<ContactDeps, 'messages'>,
): Promise<number> => (await deps.messages.counts()).new
