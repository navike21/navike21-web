'use server'

import { readSenderIp } from '@shared/infrastructure/request'
import type { FormState } from '@shared/ui'
import { revalidatePath } from 'next/cache'

import { joinWaitlist } from '../application/subscriberUseCases'
import { getSubscriberDeps, hashVisitorIp } from '../composition'
import { SUBSCRIBERS_PATH } from './subscriberLabels'
import {
  MIN_FILL_MS,
  WAITLIST_MESSAGES,
  waitlistFormSchema,
} from './waitlistSchemas'

const looksAutomated = (website: string | undefined, startedAt: number) =>
  (website ?? '') !== '' || Date.now() - startedAt < MIN_FILL_MS

/** The waitlist form of the coming soon page. */
export const joinWaitlistAction = async (
  _previous: FormState,
  formData: FormData,
): Promise<FormState> => {
  const parsed = waitlistFormSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return {
      status: 'error',
      fieldErrors: {
        email: parsed.error.issues[0]?.message ?? WAITLIST_MESSAGES.notSaved,
      },
    }
  }
  const { email, website, startedAt } = parsed.data
  if (looksAutomated(website, startedAt)) {
    return { status: 'success', message: WAITLIST_MESSAGES.joined }
  }

  try {
    const result = await joinWaitlist(getSubscriberDeps(), {
      email,
      source: 'coming_soon',
      ipHash: hashVisitorIp(await readSenderIp()),
    })
    if (!result.ok) {
      return {
        status: 'error',
        fieldErrors: { email: WAITLIST_MESSAGES.notSaved },
      }
    }
    revalidatePath(SUBSCRIBERS_PATH)
    return {
      status: 'success',
      message:
        result.value === 'joined'
          ? WAITLIST_MESSAGES.joined
          : WAITLIST_MESSAGES.alreadyJoined,
    }
  } catch {
    return {
      status: 'error',
      fieldErrors: { email: WAITLIST_MESSAGES.notSaved },
    }
  }
}
