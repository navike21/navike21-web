import {
  newPasswordSchema,
  safeRedirectPath,
  signInSchema,
  toFieldErrors,
} from './authSchemas'

describe('authSchemas', () => {
  describe('signInSchema', () => {
    it('rejects an invalid email with a Spanish message', () => {
      // Arrange
      const input = { email: 'nope', password: 'x' }

      // Act
      const result = signInSchema.safeParse(input)

      // Assert
      expect(result.success).toBe(false)
      expect(result.error && toFieldErrors(result.error)).toEqual({
        email: 'Escribe un correo válido.',
      })
    })
  })

  describe('newPasswordSchema', () => {
    it('rejects a confirmation that does not match', () => {
      // Arrange
      const input = {
        token: 't',
        purpose: 'invitation',
        password: 'a-long-password',
        confirmation: 'another-password',
      }

      // Act
      const result = newPasswordSchema.safeParse(input)

      // Assert
      expect(result.error && toFieldErrors(result.error)).toEqual({
        confirmation: 'Las contraseñas no coinciden.',
      })
    })
  })

  describe('safeRedirectPath', () => {
    it('keeps a path inside the admin', () => {
      // Arrange
      const value = '/admin/usuarios'

      // Act
      const path = safeRedirectPath(value)

      // Assert
      expect(path).toBe('/admin/usuarios')
    })

    it('falls back to the admin home for an external URL', () => {
      // Arrange
      const value = 'https://evil.example/admin'

      // Act
      const path = safeRedirectPath(value)

      // Assert
      expect(path).toBe('/admin')
    })

    it('falls back to the admin home for a protocol-relative URL', () => {
      // Arrange
      const value = '//evil.example'

      // Act
      const path = safeRedirectPath(value)

      // Assert
      expect(path).toBe('/admin')
    })
  })
})
