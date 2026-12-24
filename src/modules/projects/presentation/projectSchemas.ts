import { z } from 'zod'

import {
  FIRST_YEAR,
  PROJECT_CATEGORIES,
  PROJECT_LIMITS as LIMITS,
  SLUG_PATTERN,
} from '../domain/project'

const text = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, { error: `${label}: usa como máximo ${max} caracteres.` })

const year = z.number().int().min(FIRST_YEAR).max(2100)

const sectionBase = { id: z.string().min(1).max(64) }

const sectionSchema = z.discriminatedUnion('kind', [
  z.object({
    ...sectionBase,
    kind: z.literal('challenge'),
    title: text(LIMITS.sectionTitle, 'Título de la sección'),
    body: text(LIMITS.sectionBody, 'Texto de la sección'),
  }),
  z.object({
    ...sectionBase,
    kind: z.literal('solution'),
    title: text(LIMITS.sectionTitle, 'Título de la sección'),
    body: text(LIMITS.sectionBody, 'Texto de la sección'),
    mediaId: z.uuid().nullable(),
  }),
  z.object({
    ...sectionBase,
    kind: z.literal('results'),
    title: text(LIMITS.sectionTitle, 'Título de la sección'),
    note: text(LIMITS.sectionTitle, 'Nota de las cifras'),
    items: z
      .array(
        z.object({
          value: text(LIMITS.resultValue, 'Cifra'),
          label: text(LIMITS.resultLabel, 'Descripción de la cifra'),
        }),
      )
      .max(LIMITS.results, {
        error: `Usa como máximo ${LIMITS.results} cifras.`,
      }),
  }),
  z.object({
    ...sectionBase,
    kind: z.literal('quote'),
    quote: text(LIMITS.sectionBody, 'Cita'),
    author: text(LIMITS.client, 'Autor de la cita'),
    role: text(LIMITS.client, 'Cargo'),
  }),
])

const siteUrl = z
  .string()
  .trim()
  .transform((value) => (value === '' ? null : value))
  .pipe(
    z
      .url({
        protocol: /^https$/,
        error: 'Escribe la dirección completa, con https://',
      })
      .nullable(),
  )

export const projectContentSchema = z
  .object({
    title: text(LIMITS.title, 'Título').min(1, {
      error: 'Escribe el título del proyecto.',
    }),
    slug: z.string().trim().max(LIMITS.slug).regex(SLUG_PATTERN, {
      error: 'Usa solo minúsculas, números y guiones.',
    }),
    client: text(LIMITS.client, 'Cliente'),
    category: z.enum(PROJECT_CATEGORIES),
    workType: text(LIMITS.workType, 'Tipo de trabajo'),
    yearFrom: year,
    yearTo: year.nullable(),
    summary: text(LIMITS.summary, 'Resumen'),
    siteUrl,
    coverMediaId: z.uuid().nullable(),
    logoMediaId: z.uuid().nullable().default(null),
    sections: z.array(sectionSchema).max(LIMITS.sections, {
      error: `Usa como máximo ${LIMITS.sections} secciones.`,
    }),
    galleryMediaIds: z.array(z.uuid()).max(LIMITS.gallery, {
      error: `La galería admite hasta ${LIMITS.gallery} imágenes.`,
    }),
    seoTitle: text(LIMITS.seoTitle, 'Título para buscadores'),
    seoDescription: text(LIMITS.seoDescription, 'Descripción para buscadores'),
  })
  .refine(
    (content) => content.yearTo === null || content.yearTo >= content.yearFrom,
    {
      path: ['yearTo'],
      error: 'El año final no puede ser anterior al inicial.',
    },
  )
