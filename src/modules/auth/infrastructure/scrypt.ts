// Pure node:crypto helpers, shared by the app and scripts/create-admin.ts.
import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  type ScryptOptions,
} from 'node:crypto'

const KEY_LENGTH = 64
const SALT_BYTES = 16
const COST = 16_384
const BLOCK_SIZE = 16
const PARALLELIZATION = 1
const MAX_MEMORY = 64 * 1024 * 1024
const PREFIX = 'scrypt'

const derive = (
  password: string,
  salt: Buffer,
  options: ScryptOptions,
): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    scrypt(
      password.normalize('NFKC'),
      salt,
      KEY_LENGTH,
      options,
      (error, key) => {
        if (error) reject(error)
        else resolve(key)
      },
    )
  })

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_BYTES)
  const key = await derive(password, salt, {
    N: COST,
    r: BLOCK_SIZE,
    p: PARALLELIZATION,
    maxmem: MAX_MEMORY,
  })
  return [
    PREFIX,
    COST,
    BLOCK_SIZE,
    PARALLELIZATION,
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$')
}

type ParsedHash = {
  readonly options: ScryptOptions
  readonly salt: Buffer
  readonly key: Buffer
}

const parseHash = (passwordHash: string): ParsedHash | null => {
  const [prefix, cost, blockSize, parallelization, salt, key] =
    passwordHash.split('$')
  if (prefix !== PREFIX || !salt || !key) return null
  return {
    options: {
      N: Number(cost),
      r: Number(blockSize),
      p: Number(parallelization),
      maxmem: MAX_MEMORY,
    },
    salt: Buffer.from(salt, 'base64url'),
    key: Buffer.from(key, 'base64url'),
  }
}

export const verifyPassword = async (
  password: string,
  passwordHash: string,
): Promise<boolean> => {
  const parsed = parseHash(passwordHash)
  if (!parsed) return false
  const candidate = await derive(password, parsed.salt, parsed.options)
  return (
    candidate.length === parsed.key.length &&
    timingSafeEqual(candidate, parsed.key)
  )
}
