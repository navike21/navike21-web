import type {
  LaunchNoticeRecipient,
  LaunchNoticeStatus,
  NewSubscriber,
  Subscriber,
} from './subscriber'

export type SubscriberQuery = {
  readonly search: string
}

export interface SubscriberRepository {
  /** Saves the person, or reports that the email was already there. */
  add(subscriber: NewSubscriber): Promise<'added' | 'exists'>
  list(query: SubscriberQuery): Promise<readonly Subscriber[]>
  count(): Promise<number>
  countSince(ipHash: string, since: Date): Promise<number>
  /** False when there was no subscriber with that id. */
  delete(id: string): Promise<boolean>
  launchNoticeStatus(): Promise<LaunchNoticeStatus>
  /** Oldest sign-ups first, only those who have not had the notice. */
  pendingLaunchNotice(limit: number): Promise<readonly LaunchNoticeRecipient[]>
  /** Marks the notice as sent; false if another run already took this person. */
  claimLaunchNotice(id: string, at: Date): Promise<boolean>
  /** Undoes a claim when the email could not be sent. */
  releaseLaunchNotice(id: string): Promise<void>
}

export interface LaunchNoticeSender {
  /** False when SMTP is not configured or the message could not be sent. */
  send(recipient: LaunchNoticeRecipient): Promise<boolean>
}
