import { createHash, createHmac, randomBytes } from 'node:crypto'

const TOKEN_BYTES = 32

/** Random, URL-safe token. Only its hash is stored. */
export const generateToken = (): string =>
  randomBytes(TOKEN_BYTES).toString('base64url')

export const hashToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex')

/** Keyed hash for values that must not be stored in clear text, like IPs. */
export const hashWithSecret = (value: string, secret: string): string =>
  createHmac('sha256', secret).update(value).digest('hex')
