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

const blobEnvSchema = z.object({
  BLOB_READ_WRITE_TOKEN: z.string().startsWith('vercel_blob_rw_'),
})

const youtubeEnvSchema = z.object({
  YOUTUBE_CLIENT_ID: z.string().min(1),
  YOUTUBE_CLIENT_SECRET: z.string().min(1),
  /** 32 random bytes in base64: `openssl rand -base64 32`. */
  YOUTUBE_TOKEN_KEY: z.base64().min(43),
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
export type YouTubeEnv = z.infer<typeof youtubeEnvSchema>
export type BlobEnv = z.infer<typeof blobEnvSchema> & {
  /** Public host of our store, the only one whose files we accept. */
  readonly publicHost: string
}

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

/** The token reads vercel_blob_rw_<storeId>_<secret>; the store id names the public host. */
export const readBlobEnv = (source: EnvSource = process.env): BlobEnv => {
  const env = parseEnv(blobEnvSchema, source)
  const storeId = env.BLOB_READ_WRITE_TOKEN.split('_')[3] ?? ''
  if (storeId === '') {
    throw new Error('Invalid environment variables: BLOB_READ_WRITE_TOKEN')
  }
  return {
    ...env,
    publicHost: `${storeId.toLowerCase()}.public.blob.vercel-storage.com`,
  }
}

/** null until the three YouTube variables are set for this environment. */
export const readYouTubeEnv = (
  source: EnvSource = process.env,
): YouTubeEnv | null => {
  const parsed = youtubeEnvSchema.safeParse(source)
  return parsed.success ? parsed.data : null
}
