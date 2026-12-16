import 'server-only'
import { z } from 'zod'

type EnvSource = Readonly<Record<string, string | undefined>>

const LOCAL_APP_URL = 'http://localhost:3000'
const MIN_SECRET_LENGTH = 32

const appEnvSchema = z.object({
  APP_URL: z.url().optional(),
  VERCEL_ENV: z.string().optional(),
  VERCEL_BRANCH_URL: z.string().min(1).optional(),
  VERCEL_PROJECT_PRODUCTION_URL: z.string().min(1).optional(),
})

const databaseEnvSchema = z.object({
  DATABASE_URL: z.url(),
})

const sessionEnvSchema = z.object({
  SESSION_SECRET: z.string().min(MIN_SECRET_LENGTH),
})

const smtpEnvSchema = z.object({
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int().positive(),
  SMTP_USER: z.string().min(1),
  SMTP_PASSWORD: z.string().min(1),
  SMTP_FROM: z.string().min(1),
})

export type AppEnv = {
  /** Where links point: the preview itself on a Vercel preview. */
  readonly appUrl: URL
  /** The public production site, reachable without a Vercel login. */
  readonly publicUrl: URL
}
export type DatabaseEnv = z.infer<typeof databaseEnvSchema>
export type SessionEnv = z.infer<typeof sessionEnvSchema>
export type SmtpEnv = z.infer<typeof smtpEnvSchema>

const formatIssues = (error: z.ZodError): string =>
  error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ')

export const parseEnv = <TSchema extends z.ZodType>(
  schema: TSchema,
  source: EnvSource,
): z.infer<TSchema> => {
  const parsed = schema.safeParse(source)

  if (!parsed.success) {
    throw new Error(
      `Invalid environment variables: ${formatIssues(parsed.error)}`,
    )
  }

  return parsed.data
}

export const readAppEnv = (source: EnvSource = process.env): AppEnv => {
  const env = parseEnv(appEnvSchema, source)
  const vercelHost =
    env.VERCEL_ENV === 'preview'
      ? env.VERCEL_BRANCH_URL
      : env.VERCEL_PROJECT_PRODUCTION_URL
  const vercelUrl = vercelHost ? `https://${vercelHost}` : undefined

  const productionUrl = env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined

  return {
    appUrl: new URL(env.APP_URL ?? vercelUrl ?? LOCAL_APP_URL),
    publicUrl: new URL(productionUrl ?? env.APP_URL ?? LOCAL_APP_URL),
  }
}

export const readDatabaseEnv = (source: EnvSource = process.env): DatabaseEnv =>
  parseEnv(databaseEnvSchema, source)

export const readSessionEnv = (source: EnvSource = process.env): SessionEnv =>
  parseEnv(sessionEnvSchema, source)

export const readSmtpEnv = (source: EnvSource = process.env): SmtpEnv =>
  parseEnv(smtpEnvSchema, source)
