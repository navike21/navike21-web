import { randomBytes } from 'node:crypto'

import { createTokenCipher, keyFromBase64 } from './tokenCipher'

const KEY = randomBytes(32)

describe('token cipher', () => {
  it('encrypts so the stored text does not show the token and decrypts it back', () => {
    // Arrange
    const cipher = createTokenCipher(KEY)

    // Act
    const sealed = cipher.encrypt('1//refresh-token')

    // Assert
    expect(sealed).not.toContain('refresh-token')
    expect(sealed.startsWith('v1.')).toBe(true)
    expect(cipher.decrypt(sealed)).toBe('1//refresh-token')
    expect(cipher.encrypt('1//refresh-token')).not.toBe(sealed)
  })

  it('refuses another key, changed text and other formats', () => {
    // Arrange
    const sealed = createTokenCipher(KEY).encrypt('token')
    const [version, iv, tag] = sealed.split('.')

    // Act
    const otherKey = createTokenCipher(randomBytes(32)).decrypt(sealed)
    const changed = createTokenCipher(KEY).decrypt(
      `${version}.${iv}.${tag}.AAAA`,
    )

    // Assert
    expect(otherKey).toBeNull()
    expect(changed).toBeNull()
    expect(createTokenCipher(KEY).decrypt('plain-token')).toBeNull()
  })

  it('reads a 32-byte base64 key and refuses shorter ones', () => {
    // Act & Assert
    expect(keyFromBase64(KEY.toString('base64'))).toEqual(KEY)
    expect(() => keyFromBase64(randomBytes(16).toString('base64'))).toThrow(
      'YOUTUBE_TOKEN_KEY',
    )
  })
})
