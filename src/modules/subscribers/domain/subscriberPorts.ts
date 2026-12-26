import type { NewSubscriber, Subscriber } from './subscriber'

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
}
