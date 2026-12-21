'use client'

import { trackEvent } from '@shared/infrastructure/analytics'
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckIcon,
  describedBy,
  IDLE_FORM_STATE,
  SubmitButton,
} from '@shared/ui'
import { useActionState, useEffect, useRef, useState } from 'react'

import { SUBSCRIBER_LIMITS } from '../domain/subscriber'
import { joinWaitlistAction } from './waitlistActions'

const LABEL =
  'font-mono text-xs font-medium tracking-[0.5px] text-content-primary/62 uppercase'
const INPUT =
  'w-full rounded-field border border-white/14 bg-white/4 px-4.5 py-3.5 text-body text-content-primary placeholder:text-content-primary/60 backdrop-blur-md transition-colors hover:border-white/24 focus:border-line-focus focus:outline-none aria-invalid:border-status-error'
const NOTE = 'text-note text-content-secondary/70'

type WaitlistFormProps = {
  /** Contact email shown once the person is on the list. */
  readonly contactEmail: string
  /** Privacy policy page, opened in a new tab. */
  readonly privacyHref: string
}

/** "Avísame" form of the coming soon page. */
export const WaitlistForm = ({
  contactEmail,
  privacyHref,
}: WaitlistFormProps) => {
  const [state, formAction] = useActionState(
    joinWaitlistAction,
    IDLE_FORM_STATE,
  )
  const startedRef = useRef<HTMLInputElement>(null)
  // Kept in state so the email stays in the field when the server answers.
  const [email, setEmail] = useState('')
  const error = state.fieldErrors?.['email']

  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now())
  }, [])

  useEffect(() => {
    if (state.status === 'success')
      trackEvent('sign_up', { method: 'waitlist' })
  }, [state])

  if (state.status === 'success') {
    return (
      <div className="flex flex-col items-center gap-3.5">
        <output
          aria-live="polite"
          className="flex items-center gap-4 rounded-[28px] border border-white/12 bg-white/4 py-3.5 pr-7 pl-5 text-left text-body text-content-primary backdrop-blur-md"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-button">
            <CheckIcon width={18} height={18} strokeWidth={2.25} />
          </span>
          {state.message}
        </output>
        <p className={`${NOTE} text-center`}>
          Si quieres conversar antes, escríbenos a{' '}
          <a
            href={`mailto:${contactEmail}`}
            className="underline-offset-4 hover:text-content-primary hover:underline"
          >
            {contactEmail}
          </a>
          .
        </p>
      </div>
    )
  }

  return (
    <form
      action={formAction}
      noValidate
      className="flex w-full max-w-136 flex-col gap-3 sm:gap-3.5"
    >
      <input ref={startedRef} type="hidden" name="startedAt" defaultValue="0" />
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] size-px overflow-hidden"
      >
        <label htmlFor="waitlist-website">No llenes este campo</label>
        <input
          id="waitlist-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
        <div className="flex flex-1 flex-col gap-2.5 text-left">
          <label htmlFor="waitlist-email" className={LABEL}>
            Tu correo
          </label>
          <input
            id="waitlist-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="nombre@tunegocio.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={SUBSCRIBER_LIMITS.email}
            required
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy('waitlist-email', error)}
            className={INPUT}
          />
        </div>
        <SubmitButton size="lg" pendingLabel="Guardando…">
          Avísame
          <ArrowRightIcon width={20} height={20} />
        </SubmitButton>
      </div>
      {error ? (
        <p
          id="waitlist-email-error"
          className="flex items-start justify-center gap-2 text-note font-medium text-status-error"
        >
          <AlertCircleIcon width={18} height={18} className="shrink-0" />
          {error}
        </p>
      ) : (
        <p className={`${NOTE} text-center`}>
          Te escribimos una sola vez, el día del lanzamiento. Usamos tu correo
          solo para eso.{' '}
          <a
            href={privacyHref}
            target="_blank"
            rel="noopener"
            className="underline underline-offset-4 hover:text-content-primary"
          >
            Política de privacidad
          </a>
        </p>
      )}
    </form>
  )
}
