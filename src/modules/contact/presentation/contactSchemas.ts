import { z } from 'zod'

import {
  MESSAGE_LIMITS,
  MESSAGE_STATUSES,
  normalizeInterests,
  parseContactPoint,
  SERVICE_INTERESTS,
} from '../domain/message'

/** A real person takes longer than this to fill in the form. */
export const MIN_FILL_MS = 3000

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Escribe tu nombre.')
    .max(MESSAGE_LIMITS.name, 'El nombre es muy largo.'),
  contact: z
    .string()
    .max(MESSAGE_LIMITS.contact, 'Revisa tu correo o WhatsApp.')
    .transform((value, ctx) => {
      const point = parseContactPoint(value)
      if (!point) {
        ctx.addIssue({
          code: 'custom',
          message:
            value.trim() === ''
              ? 'Déjanos tu correo o tu WhatsApp.'
              : 'Escribe un correo o un número de WhatsApp válido.',
        })
        return z.NEVER
      }
      return point
    }),
  /** Every chip picked in "¿Qué necesitas?"; at least one. */
  service: z
    .array(z.enum(SERVICE_INTERESTS), 'Elige qué necesitas.')
    .min(1, 'Elige qué necesitas.')
    .transform(normalizeInterests),
  body: z
    .string()
    .trim()
    .min(MESSAGE_LIMITS.bodyMin, 'Cuéntanos un poco más de tu proyecto.')
    .max(MESSAGE_LIMITS.body, 'El mensaje es muy largo; resume un poco.'),
  privacy: z.literal('on', 'Acepta la política de privacidad para enviar.'),
  page: z
    .string()
    .max(MESSAGE_LIMITS.page)
    .regex(/^\/[\w\-/]*$/)
    .catch('/'),
  /** Hidden field people never see; bots fill it in. */
  website: z.string().max(MESSAGE_LIMITS.page).optional(),
  startedAt: z.coerce.number().int().nonnegative(),
})

export const deleteMessageSchema = z.object({ id: z.uuid() })

export const statusFormSchema = z.object({
  id: z.uuid(),
  status: z.enum(MESSAGE_STATUSES),
})
