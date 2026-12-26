import { err, HOUR_MS, ok, type Clock, type Result } from '@shared/domain'

import {
  SUBSCRIBER_LIMITS,
  type Subscriber,
  type SubscriberSource,
} from '../domain/subscriber'
import type {
  SubscriberQuery,
  SubscriberRepository,
} from '../domain/subscriberPorts'

export type SubscriberDeps = {
  readonly subscribers: SubscriberRepository
  readonly clock: Clock
}

export type JoinInput = {
  readonly email: string
  readonly source: SubscriberSource
  readonly ipHash: string
}

export type JoinOutcome = 'joined' | 'already_joined'

export type JoinError = { readonly code: 'TOO_MANY_SIGNUPS' }

/** Adds the email to the list; signing up twice is not an error. */
export const joinWaitlist = async (
  deps: SubscriberDeps,
  input: JoinInput,
): Promise<Result<JoinOutcome, JoinError>> => {
  const now = deps.clock()
  const recent = await deps.subscribers.countSince(
    input.ipHash,
    new Date(now.getTime() - HOUR_MS),
  )
  if (recent >= SUBSCRIBER_LIMITS.perWindow) {
    return err({ code: 'TOO_MANY_SIGNUPS' })
  }
  const saved = await deps.subscribers.add({
    email: input.email,
    name: null,
    source: input.source,
    consentAt: now,
    createdAt: now,
    ipHash: input.ipHash,
  })
  return ok(saved === 'added' ? 'joined' : 'already_joined')
}

export type SubscriberList = {
  readonly subscribers: readonly Subscriber[]
  readonly total: number
}

export const listSubscribers = async (
  deps: SubscriberDeps,
  query: SubscriberQuery,
): Promise<SubscriberList> => {
  const [subscribers, total] = await Promise.all([
    deps.subscribers.list(query),
    deps.subscribers.count(),
  ])
  return { subscribers, total }
}

export type DeleteSubscriberError = { readonly code: 'SUBSCRIBER_NOT_FOUND' }

/** Removes the email for good: after the launch notice or on request. */
export const deleteSubscriber = async (
  deps: Pick<SubscriberDeps, 'subscribers'>,
  id: string,
): Promise<Result<void, DeleteSubscriberError>> =>
  (await deps.subscribers.delete(id))
    ? ok(undefined)
    : err({ code: 'SUBSCRIBER_NOT_FOUND' })
