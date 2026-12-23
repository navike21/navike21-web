'use client'

import { trackEvent } from '@shared/infrastructure/analytics'
import {
  Alert,
  ArrowRightIcon,
  Checkbox,
  describedBy,
  IDLE_FORM_STATE,
  SubmitButton,
} from '@shared/ui'
import { usePathname, useRouter } from 'next/navigation'
import { type ReactNode, useActionState, useEffect, useRef } from 'react'

import {
  MESSAGE_LIMITS,
  SERVICE_INTERESTS,
  type ServiceInterest,
} from '../domain/message'
import { sendContactMessageAction } from './contactActions'

const SERVICE_CHIPS: Record<ServiceInterest, string> = {
  web: 'Web o tienda',
  software: 'Software o app',
  design: 'Diseño y marca',
  marketing: 'Marketing y SEO',
  unsure: 'Aún no lo sé',
}

const LABEL =
  'font-mono text-xs font-medium tracking-[0.5px] text-content-primary/62 uppercase'
const INPUT =
  'w-full rounded-field border border-white/14 bg-white/4 px-4.5 py-3.5 text-body text-content-primary placeholder:text-content-tertiary transition-colors hover:border-white/24 focus:border-line-focus focus:outline-none aria-invalid:border-status-error'
const CHIP =
  'inline-flex h-11 cursor-pointer items-center rounded-full border border-white/22 px-4.5 text-note text-content-primary/80 transition duration-(--duration-base) ease-out-soft hover:border-white/40 hover:text-content-primary peer-checked:border-transparent peer-checked:bg-gradient-button peer-checked:text-content-primary peer-checked:inset-shadow-highlight peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-cyan-300'

type PublicFieldProps = {
  readonly id: string
  readonly label: string
  readonly error: string | undefined
  readonly children: ReactNode
}

const PublicField = ({ id, label, error, children }: PublicFieldProps) => (
  <div className="flex flex-1 flex-col gap-2.5">
    <label htmlFor={id} className={LABEL}>
      {label}
    </label>
    {children}
    {error ? (
      <p id={`${id}-error`} className="text-note text-status-error">
        {error}
      </p>
    ) : null}
  </div>
)

/** The page that thanks the visitor once the message is saved. */
const THANKS_PATH = '/gracias'

type ContactFormProps = {
  readonly whatsappHref: string
  /** Privacy policy page, opened in a new tab from the consent checkbox. */
  readonly privacyHref: string
}

/** Short form of the Conversemos section, on every public page. Once sent, it
 * shows its confirmation and moves on to the Gracias page. */
export const ContactForm = ({
  whatsappHref,
  privacyHref,
}: ContactFormProps) => {
  const [state, formAction] = useActionState(
    sendContactMessageAction,
    IDLE_FORM_STATE,
  )
  const page = usePathname()
  const router = useRouter()
  const startedRef = useRef<HTMLInputElement>(null)
  const errors = state.fieldErrors ?? {}

  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now())
  }, [])

  useEffect(() => {
    if (state.status === 'success') {
      trackEvent('generate_lead', { form: 'conversemos', page_path: page })
      router.push(THANKS_PATH)
    }
  }, [state, page, router])

  if (state.status === 'success') {
    return (
      <div className="flex flex-col gap-5">
        <Alert tone="success">{state.message}</Alert>
        <a
          href={whatsappHref}
          className="inline-flex items-center gap-2 font-semibold text-cyan-300 hover:underline"
        >
          ¿Algo urgente? Escríbenos por WhatsApp
          <ArrowRightIcon width={18} height={18} />
        </a>
      </div>
    )
  }

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      <input type="hidden" name="page" value={page} />
      <input ref={startedRef} type="hidden" name="startedAt" defaultValue="0" />
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] size-px overflow-hidden"
      >
        <label htmlFor="contact-website">No llenes este campo</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      {state.status === 'error' && state.message ? (
        <Alert tone="error">{state.message}</Alert>
      ) : null}
      <div className="flex flex-col gap-4 sm:flex-row">
        <PublicField id="contact-name" label="Nombre" error={errors['name']}>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="Tu nombre"
            maxLength={MESSAGE_LIMITS.name}
            required
            aria-invalid={Boolean(errors['name'])}
            aria-describedby={describedBy('contact-name', errors['name'])}
            className={INPUT}
          />
        </PublicField>
        <PublicField
          id="contact-point"
          label="Correo o WhatsApp"
          error={errors['contact']}
        >
          <input
            id="contact-point"
            name="contact"
            autoComplete="email"
            placeholder="Cómo te contactamos"
            maxLength={MESSAGE_LIMITS.contact}
            required
            aria-invalid={Boolean(errors['contact'])}
            aria-describedby={describedBy('contact-point', errors['contact'])}
            className={INPUT}
          />
        </PublicField>
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className={`${LABEL} mb-3`}>¿Qué necesitas?</legend>
        <div className="flex flex-wrap gap-2">
          {SERVICE_INTERESTS.map((service) => (
            <label key={service} className="relative">
              <input
                type="radio"
                name="service"
                value={service}
                defaultChecked={service === 'web'}
                className="peer sr-only"
              />
              <span className={CHIP}>{SERVICE_CHIPS[service]}</span>
            </label>
          ))}
        </div>
        {errors['service'] ? (
          <p className="text-note text-status-error">{errors['service']}</p>
        ) : null}
      </fieldset>
      <PublicField
        id="contact-body"
        label="Cuéntanos de tu proyecto"
        error={errors['body']}
      >
        <textarea
          id="contact-body"
          name="body"
          rows={5}
          placeholder="Qué quieres lograr, en pocas líneas"
          maxLength={MESSAGE_LIMITS.body}
          required
          aria-invalid={Boolean(errors['body'])}
          aria-describedby={describedBy('contact-body', errors['body'])}
          className={`${INPUT} min-h-33 resize-y`}
        />
      </PublicField>
      <div className="flex flex-col gap-2">
        <Checkbox
          name="privacy"
          required
          aria-invalid={Boolean(errors['privacy'])}
          className="text-note text-content-primary/70"
        >
          Acepto la{' '}
          <a
            href={privacyHref}
            target="_blank"
            rel="noopener"
            className="text-cyan-300 underline-offset-4 hover:underline"
          >
            política de privacidad
          </a>
        </Checkbox>
        {errors['privacy'] ? (
          <p className="text-note text-status-error">{errors['privacy']}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <SubmitButton size="lg" pendingLabel="Enviando…">
          Enviar mensaje
          <ArrowRightIcon width={18} height={18} />
        </SubmitButton>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-semibold text-cyan-300 hover:underline"
        >
          ¿Prefieres WhatsApp? Escríbenos
          <ArrowRightIcon width={18} height={18} />
        </a>
      </div>
    </form>
  )
}
