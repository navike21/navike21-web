'use client'

import { trackEvent } from '@shared/infrastructure/analytics'
import {
  Alert,
  type FormState,
  ArrowLabel,
  Checkbox,
  describedBy,
  IDLE_FORM_STATE,
  SubmitButton,
} from '@shared/ui'
import { usePathname, useRouter } from 'next/navigation'
import {
  type ChangeEvent,
  type ReactNode,
  useActionState,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  interestOfServiceKey,
  MESSAGE_LIMITS,
  SERVICE_INTERESTS,
  type ServiceInterest,
} from '../domain/message'
import { sendContactMessageAction } from './contactActions'
import {
  type ContactDraft,
  saveDraftForReload,
  takeDraft,
} from './contactDraft'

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

const SEND_FAILED: FormState = {
  status: 'error',
  message:
    'No pudimos enviar tu mensaje. Inténtalo de nuevo o escríbenos por WhatsApp.',
}

/**
 * Sends the message. If sending fails because the site was deployed while the
 * page was open, the old Server Action is gone: the draft is saved and the
 * page reloads onto the new version instead of showing an error.
 */
const sendOrReload = async (
  state: FormState,
  formData: FormData,
): Promise<FormState> => {
  try {
    return await sendContactMessageAction(state, formData)
  } catch {
    if (saveDraftForReload(formData, globalThis.sessionStorage)) {
      globalThis.location.reload()
      return state
    }
    return SEND_FAILED
  }
}

const fillForm = (form: HTMLFormElement, draft: ContactDraft): void => {
  for (const name of ['name', 'contact', 'body'] as const) {
    const field = form.elements.namedItem(name)
    if (
      field instanceof HTMLInputElement ||
      field instanceof HTMLTextAreaElement
    ) {
      field.value = draft[name]
    }
  }
  const picked = draft.service.split(',')
  for (const chip of form.querySelectorAll<HTMLInputElement>(
    'input[name="service"]',
  )) {
    chip.checked = picked.includes(chip.value)
  }
}

/**
 * "Aún no lo sé" goes alone: picking it clears the other answers, and
 * picking any other answer clears it.
 */
const keepUnsureAlone = (event: ChangeEvent<HTMLInputElement>): void => {
  const chip = event.currentTarget
  if (!chip.checked) return
  const unsure = chip.value === 'unsure'
  for (const other of chip.form?.querySelectorAll<HTMLInputElement>(
    'input[name="service"]',
  ) ?? []) {
    if (other !== chip && (unsure || other.value === 'unsure'))
      other.checked = false
  }
}

/** A service of the site and its page, to pick its answer ahead of time. */
type ServicePage = { readonly key: string; readonly href: string }

/** The answer picked ahead of time on a service page, if this is one. */
const preselectedOn = (
  page: string,
  servicePages: readonly ServicePage[],
): ServiceInterest | undefined => {
  const servicePage = servicePages.find((candidate) => candidate.href === page)
  return servicePage ? interestOfServiceKey(servicePage.key) : undefined
}

/** The picked answers of "¿Qué necesitas?", joined with commas. */
const pickedServices = (formData: FormData): string =>
  formData
    .getAll('service')
    .filter((value) => typeof value === 'string')
    .join(',')

/** The page that thanks the visitor once the message is saved. */
const THANKS_PATH = '/gracias'

type ContactFormProps = {
  readonly whatsappHref: string
  /** Privacy policy page, opened in a new tab from the consent checkbox. */
  readonly privacyHref: string
  /**
   * The service pages: on one of them its answer comes picked. Elsewhere
   * "¿Qué necesitas?" starts with nothing picked.
   */
  readonly servicePages?: readonly ServicePage[]
}

/** Short form of the Conversemos section, on every public page. Once sent, it
 * shows its confirmation and moves on to the Gracias page. */
export const ContactForm = ({
  whatsappHref,
  privacyHref,
  servicePages = [],
}: ContactFormProps) => {
  const pickedRef = useRef('')
  const [state, formAction] = useActionState(
    async (previous: FormState, formData: FormData) => {
      pickedRef.current = pickedServices(formData)
      return sendOrReload(previous, formData)
    },
    IDLE_FORM_STATE,
  )
  const [restored, setRestored] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const page = usePathname()
  const preselected = preselectedOn(page, servicePages)
  const router = useRouter()
  const startedRef = useRef<HTMLInputElement>(null)
  const errors = state.fieldErrors ?? {}

  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now())
    const draft = takeDraft(globalThis.sessionStorage)
    if (draft && formRef.current) {
      fillForm(formRef.current, draft)
      setRestored(true)
    }
  }, [])

  useEffect(() => {
    if (state.status === 'success') {
      trackEvent('generate_lead', {
        form: 'conversemos',
        page_path: page,
        services: pickedRef.current,
      })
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
          <ArrowLabel size={18}>
            ¿Algo urgente? Escríbenos por WhatsApp
          </ArrowLabel>
        </a>
      </div>
    )
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      className="flex flex-col gap-6"
    >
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
      {restored && state.status === 'idle' ? (
        <Alert tone="info">
          Actualizamos la web mientras escribías. Tu mensaje sigue aquí:
          revísalo y envíalo otra vez.
        </Alert>
      ) : null}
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
      {/* Keyed by page: the form stays mounted between service pages. */}
      <fieldset key={page} className="flex flex-col gap-3">
        <legend className={`${LABEL} mb-3`}>
          ¿Qué necesitas?{' '}
          <span className="normal-case">(puedes elegir varias)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {SERVICE_INTERESTS.map((service) => (
            <label key={service} className="relative">
              <input
                type="checkbox"
                name="service"
                value={service}
                defaultChecked={service === preselected}
                onChange={keepUnsureAlone}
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
          <ArrowLabel size={18}>Enviar mensaje</ArrowLabel>
        </SubmitButton>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-semibold text-cyan-300 hover:underline"
        >
          <ArrowLabel size={18}>¿Prefieres WhatsApp? Escríbenos</ArrowLabel>
        </a>
      </div>
    </form>
  )
}
