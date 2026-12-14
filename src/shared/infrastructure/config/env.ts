import 'server-only'
import { z } from 'zod'

type EnvSource = Readonly<Record<string, string | undefined>>

const LOCAL_APP_URL = 'http://localhost:3000'

const appEnvSchema = z.object({
  APP_URL: z.url().optional(),
  VERCEL_PROJECT_PRODUCTION_URL: z.string().min(1).optional(),
})

export type AppEnv = {
  readonly appUrl: URL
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
  const productionUrl = env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined

  return { appUrl: new URL(env.APP_URL ?? productionUrl ?? LOCAL_APP_URL) }
}
