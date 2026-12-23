import { z } from 'zod'

import { CLIENT_LIMITS } from '../domain/client'
import { TESTIMONIAL_LIMITS, TESTIMONIAL_STATUSES } from '../domain/testimonial'

const text = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, { error: `${label}: usa como máximo ${max} caracteres.` })

const required = (max: number, label: string) =>
  text(max, label).min(1, { error: `${label}: no puede quedar vacío.` })

const siteUrl = z
  .string()
  .trim()
  .max(CLIENT_LIMITS.siteUrl, {
    error: `Enlace: usa como máximo ${CLIENT_LIMITS.siteUrl} caracteres.`,
  })
  .transform((value) => (value === '' ? null : value))
  .pipe(
    z
      .url({
        protocol: /^https$/,
        error: 'Enlace: escribe la dirección completa, con https://',
      })
      .nullable(),
  )

export const clientContentSchema = z.object({
  name: required(CLIENT_LIMITS.name, 'Nombre'),
  siteUrl,
  logoMediaId: z.uuid().nullable(),
})

export const testimonialContentSchema = z.object({
  quote: required(TESTIMONIAL_LIMITS.quote, 'Testimonio'),
  authorName: required(TESTIMONIAL_LIMITS.authorName, 'Nombre'),
  authorRole: text(TESTIMONIAL_LIMITS.authorRole, 'Cargo'),
  company: text(TESTIMONIAL_LIMITS.company, 'Empresa'),
  status: z.enum(TESTIMONIAL_STATUSES),
})

/** The id of an item to edit, or "" to add a new one. */
export const optionalIdSchema = z
  .string()
  .transform((value) => (value === '' ? null : value))
  .pipe(z.uuid().nullable())

export const orderSchema = z.array(z.uuid()).max(500)
