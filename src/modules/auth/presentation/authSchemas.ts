import type { Route } from 'next'
import { z } from 'zod'

import {
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '../domain/authPolicy'

const email = z.email({ error: 'Escribe un correo válido.' })

const newPassword = z
  .string()
  .min(PASSWORD_MIN_LENGTH, {
    error: `Usa al menos ${PASSWORD_MIN_LENGTH} caracteres.`,
  })
  .max(PASSWORD_MAX_LENGTH, {
    error: `Usa como máximo ${PASSWORD_MAX_LENGTH} caracteres.`,
  })

export const signInSchema = z.object({
  email,
  password: z.string().min(1, { error: 'Escribe tu contraseña.' }),
})

export const passwordResetRequestSchema = z.object({ email })

export const newPasswordSchema = z
  .object({
    token: z.string().min(1),
    purpose: z.enum(['password_reset', 'invitation']),
    password: newPassword,
    confirmation: z.string(),
  })
  .refine((data) => data.password === data.confirmation, {
    path: ['confirmation'],
    error: 'Las contraseñas no coinciden.',
  })

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, { error: 'Escribe tu contraseña actual.' }),
    newPassword,
    confirmation: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmation, {
    path: ['confirmation'],
    error: 'Las contraseñas no coinciden.',
  })

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: 'Escribe tu nombre.' })
    .max(NAME_MAX_LENGTH, {
      error: `Usa como máximo ${NAME_MAX_LENGTH} caracteres.`,
    }),
  email,
})

export const sessionTargetSchema = z.object({ sessionId: z.string().min(1) })

export const emailTokenSchema = z.object({ token: z.string().min(1) })

export const toFieldErrors = (
  error: z.ZodError,
): Readonly<Record<string, string>> =>
  Object.fromEntries(
    error.issues.map((issue) => [
      String(issue.path[0] ?? 'form'),
      issue.message,
    ]),
  )

const isAdminPath = (value: unknown): value is Route =>
  typeof value === 'string' &&
  value.startsWith('/admin') &&
  !value.startsWith('//')

export const safeRedirectPath = (value: unknown): Route =>
  isAdminPath(value) ? value : '/admin'
