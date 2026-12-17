import 'server-only'
import { neon } from '@neondatabase/serverless'
import { readDatabaseEnv } from '@shared/infrastructure/config'
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http'

export type Database = NeonHttpDatabase

let database: Database | undefined

export const getDatabase = (): Database => {
  database ??= drizzle({ client: neon(readDatabaseEnv().DATABASE_URL) })
  return database
}
