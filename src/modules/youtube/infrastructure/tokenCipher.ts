import 'server-only'
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

const ALGORITHM = 'aes-256-gcm'
const KEY_BYTES = 32
const IV_BYTES = 12
const VERSION = 'v1'

export interface TokenCipher {
  encrypt(plain: string): string
  /** null when the value was not made with this key or was changed. */
  decrypt(sealed: string): string | null
}

/** Reads YOUTUBE_TOKEN_KEY: 32 random bytes in base64 (`openssl rand -base64 32`). */
export const keyFromBase64 = (value: string): Buffer => {
  const key = Buffer.from(value, 'base64')
  if (key.length !== KEY_BYTES) {
    throw new Error('YOUTUBE_TOKEN_KEY must be 32 bytes in base64')
  }
  return key
}

/**
 * AES-256-GCM, so a token read from the database is useless without the key
 * that lives only in Vercel, and any change to the stored text is detected.
 */
export const createTokenCipher = (key: Buffer): TokenCipher => ({
  encrypt(plain) {
    const iv = randomBytes(IV_BYTES)
    const cipher = createCipheriv(ALGORITHM, key, iv)
    const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
    return [
      VERSION,
      iv.toString('base64url'),
      cipher.getAuthTag().toString('base64url'),
      data.toString('base64url'),
    ].join('.')
  },
  decrypt(sealed) {
    const [version, iv, tag, data] = sealed.split('.')
    if (version !== VERSION || !iv || !tag || data === undefined) return null
    try {
      const decipher = createDecipheriv(
        ALGORITHM,
        key,
        Buffer.from(iv, 'base64url'),
      )
      decipher.setAuthTag(Buffer.from(tag, 'base64url'))
      return Buffer.concat([
        decipher.update(Buffer.from(data, 'base64url')),
        decipher.final(),
      ]).toString('utf8')
    } catch {
      return null
    }
  },
})
