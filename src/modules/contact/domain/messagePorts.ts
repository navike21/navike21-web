import type {
  ContactMessage,
  MessageStatus,
  NewContactMessage,
} from './message'

export type MessageFilter = 'new' | 'all' | 'replied' | 'archived'

export type MessageQuery = {
  readonly filter: MessageFilter
  readonly search: string
}

export type MessageCounts = Readonly<Record<MessageFilter, number>>

export interface MessageRepository {
  create(message: NewContactMessage): Promise<ContactMessage>
  findById(id: string): Promise<ContactMessage | null>
  list(query: MessageQuery): Promise<readonly ContactMessage[]>
  counts(): Promise<MessageCounts>
  setStatus(id: string, status: MessageStatus): Promise<void>
  markAutoReplySent(id: string): Promise<void>
  countSince(ipHash: string, since: Date): Promise<number>
  /** False when there was no message with that id. */
  delete(id: string): Promise<boolean>
  /** Deletes every message received before the date; returns how many. */
  deleteReceivedBefore(date: Date): Promise<number>
}

/** Sends the emails; each returns false when the mail could not go out. */
export interface ContactNotifier {
  notifyTeam(message: ContactMessage): Promise<boolean>
  sendAutoReply(
    message: ContactMessage & { readonly email: string },
  ): Promise<boolean>
}
