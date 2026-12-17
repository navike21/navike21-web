import { err, ok } from './result'

describe('Result', () => {
  describe('ok', () => {
    it('wraps a value as a successful result', () => {
      // Arrange
      const value = { id: 'project-1' }

      // Act
      const result = ok(value)

      // Assert
      expect(result).toEqual({ ok: true, value })
    })
  })

  describe('err', () => {
    it('wraps an error as a failed result', () => {
      // Arrange
      const error = { code: 'NOT_FOUND' }

      // Act
      const result = err(error)

      // Assert
      expect(result).toEqual({ ok: false, error })
    })
  })
})
