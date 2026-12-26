import { isEmail } from '@shared/domain'

/** Where the person left their email. */
export const SUBSCRIBER_SOURCES = ['coming_soon'] as const
export type SubscriberSource = (typeof SUBSCRIBER_SOURCES)[number]

export const SUBSCRIBER_LIMITS = {
  email: 120,
  search: 100,
  /** Sign-ups allowed from one connection per hour. */
  perWindow: 5,
  page: 200,
  /** Launch notices sent per click, so one run stays well inside SMTP limits. */
  noticeBatch: 25,
} as const

export type Subscriber = {
  readonly id: string
  readonly email: string
  readonly name: string | null
  readonly source: SubscriberSource
  readonly consentAt: Date
  readonly createdAt: Date
}

/** Who still has to get the one email the waitlist promised. */
export type LaunchNoticeRecipient = Pick<Subscriber, 'id' | 'email' | 'name'>

export type LaunchNoticeStatus = {
  readonly total: number
  readonly sent: number
}

export type NewSubscriber = Omit<Subscriber, 'id'> & {
  readonly ipHash: string
}

export type EmailProblem = 'empty' | 'missing_domain' | 'invalid'

/** Reads what the person typed; the problem says which message to show. */
export const parseSubscriberEmail = (
  value: string,
): { readonly email: string } | { readonly problem: EmailProblem } => {
  const trimmed = value.trim()
  if (trimmed === '') return { problem: 'empty' }
  if (isEmail(trimmed)) return { email: trimmed.toLowerCase() }
  const domain = trimmed.split('@')[1] ?? ''
  return trimmed.includes('@') && !domain.includes('.')
    ? { problem: 'missing_domain' }
    : { problem: 'invalid' }
}
