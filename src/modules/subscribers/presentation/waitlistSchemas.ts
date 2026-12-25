import { z } from 'zod'

import {
  parseSubscriberEmail,
  SUBSCRIBER_LIMITS,
  type EmailProblem,
} from '../domain/subscriber'

/** A real person takes longer than this to type an email. */
export const MIN_FILL_MS = 2000

const EMAIL_MESSAGES: Record<EmailProblem, string> = {
  empty: 'Escribe tu correo para avisarte.',
  missing_domain:
    'Falta el final del correo, por ejemplo nombre@tunegocio.com.',
  invalid: 'Revisa tu correo, por ejemplo nombre@tunegocio.com.',
}

export const waitlistFormSchema = z.object({
  email: z
    .string()
    .max(SUBSCRIBER_LIMITS.email, EMAIL_MESSAGES.invalid)
    .transform((value, ctx) => {
      const parsed = parseSubscriberEmail(value)
      if ('problem' in parsed) {
        ctx.addIssue({
          code: 'custom',
          message: EMAIL_MESSAGES[parsed.problem],
        })
        return z.NEVER
      }
      return parsed.email
    }),
  /** Hidden field people never see; bots fill it in. */
  website: z.string().max(200).optional(),
  startedAt: z.coerce.number().int().nonnegative(),
})

export const WAITLIST_MESSAGES = {
  joined: 'Listo, te avisaremos el viernes 1 de enero.',
  alreadyJoined:
    'Este correo ya está en la lista. Te avisaremos el 1 de enero.',
  notSaved: 'No pudimos guardar tu correo. Inténtalo de nuevo en unos minutos.',
} as const
