import { stdin, stdout } from 'node:process'
// Creates the first administrator. Usage:
//   node --env-file=.env.local scripts/create-admin.ts "José Iván" ivan@navike21.com
// The password is read from the terminal and never stored in clear text.
import { createInterface } from 'node:readline/promises'

import { neon } from '@neondatabase/serverless'

import { hashPassword } from '../src/modules/auth/infrastructure/scrypt.ts'

const MIN_PASSWORD_LENGTH = 12

const [name, rawEmail] = process.argv.slice(2)
const databaseUrl = process.env['DATABASE_URL']

if (!name || !rawEmail || !databaseUrl) {
  throw new Error(
    'Usage: node --env-file=.env.local scripts/create-admin.ts "<name>" <email> (needs DATABASE_URL)',
  )
}

const email = rawEmail.trim().toLowerCase()
const prompt = createInterface({ input: stdin, output: stdout })
const password = await prompt.question('Password (12+ characters): ')
prompt.close()

if (password.length < MIN_PASSWORD_LENGTH) {
  throw new Error('The password needs at least 12 characters.')
}

const sql = neon(databaseUrl)
const passwordHash = await hashPassword(password)

await sql`
  insert into users (email, name, role, status, password_hash)
  values (${email}, ${name}, 'admin', 'active', ${passwordHash})
  on conflict (email) do update
    set role = 'admin', status = 'active', password_hash = excluded.password_hash
`

stdout.write(`Administrator ready: ${email}\n`)
