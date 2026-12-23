'use server'

import { requireUser } from '@modules/auth'
import {
  isStatusBypassAllowed,
  STATUS_BYPASS_COOKIE,
} from '@shared/infrastructure/config'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'

/** 30 days: long enough for a round of testing, short enough to be forgotten. */
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30

/** Hides or shows the status screen in this browser. Does nothing in production. */
export const setStatusBypassAction = async (formData: FormData) => {
  await requireUser()
  if (!isStatusBypassAllowed()) return
  const store = await cookies()
  if (formData.get('hide') === 'true') {
    store.set(STATUS_BYPASS_COOKIE, '1', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: MAX_AGE_SECONDS,
    })
  } else {
    store.delete(STATUS_BYPASS_COOKIE)
  }
  revalidatePath('/admin', 'layout')
}
