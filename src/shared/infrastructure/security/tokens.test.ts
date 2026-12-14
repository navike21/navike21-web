import { generateToken, hashToken, hashWithSecret } from './tokens'

describe('tokens', () => {
  describe('generateToken', () => {
    it('returns a different URL-safe token on each call', () => {
      // Arrange
      const urlSafe = /^[\w-]+$/

      // Act
      const first = generateToken()
      const second = generateToken()

      // Assert
      expect(first).toMatch(urlSafe)
      expect(first).not.toBe(second)
    })
  })

  describe('hashToken', () => {
    it('returns the same SHA-256 hex digest for the same token', () => {
      // Arrange
      const token = 'abc'

      // Act
      const digest = hashToken(token)

      // Assert
      expect(digest).toBe(hashToken('abc'))
      expect(digest).toHaveLength(64)
    })
  })

  describe('hashWithSecret', () => {
    it('changes the digest when the secret changes', () => {
      // Arrange
      const value = '203.0.113.7'

      // Act
      const first = hashWithSecret(value, 'secret-a')
      const second = hashWithSecret(value, 'secret-b')

      // Assert
      expect(first).not.toBe(second)
    })
  })
})
