import { err, ok, type Clock, type Result } from '@shared/domain'

import {
  SUBSCRIBER_LIMITS,
  type LaunchNoticeStatus,
} from '../domain/subscriber'
import type {
  LaunchNoticeSender,
  SubscriberRepository,
} from '../domain/subscriberPorts'

export type LaunchNoticeDeps = {
  readonly subscribers: SubscriberRepository
  readonly notices: LaunchNoticeSender
  readonly clock: Clock
  /** The notice goes out only from this moment on. */
  readonly launchAt: Date
}

export type LaunchNoticeReport = {
  readonly sent: number
  readonly failed: number
  /** People still waiting for the notice after this run. */
  readonly remaining: number
}

export type LaunchNoticeError =
  | { readonly code: 'NOT_LAUNCHED' }
  | { readonly code: 'NOTHING_TO_SEND' }

export const getLaunchNoticeStatus = (
  deps: Pick<LaunchNoticeDeps, 'subscribers'>,
): Promise<LaunchNoticeStatus> => deps.subscribers.launchNoticeStatus()

/**
 * Sends the launch email to the next batch, one message per person so no
 * one sees another address. Each person is claimed first, so two runs at
 * once never write to the same address twice; a failed send is released.
 */
export const sendLaunchNotices = async (
  deps: LaunchNoticeDeps,
): Promise<Result<LaunchNoticeReport, LaunchNoticeError>> => {
  if (deps.clock().getTime() < deps.launchAt.getTime()) {
    return err({ code: 'NOT_LAUNCHED' })
  }
  const pending = await deps.subscribers.pendingLaunchNotice(
    SUBSCRIBER_LIMITS.noticeBatch,
  )
  if (pending.length === 0) return err({ code: 'NOTHING_TO_SEND' })

  let sent = 0
  let failed = 0
  for (const recipient of pending) {
    const claimed = await deps.subscribers.claimLaunchNotice(
      recipient.id,
      deps.clock(),
    )
    if (!claimed) continue
    const delivered = await deps.notices.send(recipient).catch(() => false)
    if (delivered) {
      sent += 1
    } else {
      failed += 1
      await deps.subscribers.releaseLaunchNotice(recipient.id)
    }
  }
  const status = await deps.subscribers.launchNoticeStatus()
  return ok({ sent, failed, remaining: status.total - status.sent })
}
