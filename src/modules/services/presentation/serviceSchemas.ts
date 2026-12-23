import { z } from 'zod'

import {
  CTA_TARGETS,
  SERVICE_KEYS,
  SERVICE_LIMITS as LIMITS,
  SLUG_PATTERN,
} from '../domain/service'

const text = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, { error: `${label}: usa como máximo ${max} caracteres.` })

const required = (max: number, label: string) =>
  text(max, label).min(1, { error: `${label}: no puede quedar vacío.` })

export const serviceKeySchema = z.enum(SERVICE_KEYS)

export const serviceContentSchema = z.object({
  name: required(LIMITS.name, 'Nombre'),
  slug: z
    .string()
    .trim()
    .min(1, { error: 'Dirección web: no puede quedar vacía.' })
    .max(LIMITS.slug, {
      error: `Dirección web: usa como máximo ${LIMITS.slug} caracteres.`,
    })
    .regex(SLUG_PATTERN, {
      error: 'Dirección web: usa solo minúsculas, números y guiones.',
    }),
  summary: required(LIMITS.summary, 'Descripción corta'),
  keyPoints: z
    .array(text(LIMITS.keyPoint, 'Punto clave'))
    .transform((points) => points.filter((point) => point !== ''))
    .pipe(
      z
        .array(z.string())
        .min(LIMITS.minKeyPoints, {
          error: `Puntos clave: escribe entre ${LIMITS.minKeyPoints} y ${LIMITS.maxKeyPoints}.`,
        })
        .max(LIMITS.maxKeyPoints, {
          error: `Puntos clave: escribe entre ${LIMITS.minKeyPoints} y ${LIMITS.maxKeyPoints}.`,
        }),
    ),
  intro: text(LIMITS.intro, 'Qué resolvemos'),
  includes: z
    .array(
      z.object({
        title: text(LIMITS.includeTitle, 'Título'),
        description: text(LIMITS.includeDescription, 'Descripción'),
      }),
    )
    .max(LIMITS.maxIncludes, {
      error: `Qué incluye: usa como máximo ${LIMITS.maxIncludes}.`,
    }),
  ctaLabel: required(LIMITS.ctaLabel, 'Texto del botón'),
  ctaTarget: z.enum(CTA_TARGETS),
  imageMediaId: z.uuid().nullable(),
  seoTitle: text(LIMITS.seoTitle, 'Título para buscadores'),
  seoDescription: text(LIMITS.seoDescription, 'Descripción para buscadores'),
})
