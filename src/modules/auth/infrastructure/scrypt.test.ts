import { hashPassword, verifyPassword } from './scrypt'

describe('scrypt', () => {
  it('verifies the password that produced the hash', async () => {
    // Arrange
    const passwordHash = await hashPassword('correct horse battery')

    // Act
    const matches = await verifyPassword('correct horse battery', passwordHash)

    // Assert
    expect(matches).toBe(true)
  })

  it('rejects a different password', async () => {
    // Arrange
    const passwordHash = await hashPassword('correct horse battery')

    // Act
    const matches = await verifyPassword('wrong horse battery', passwordHash)

    // Assert
    expect(matches).toBe(false)
  })

  it('salts every hash', async () => {
    // Arrange
    const password = 'correct horse battery'

    // Act
    const first = await hashPassword(password)
    const second = await hashPassword(password)

    // Assert
    expect(first).not.toBe(second)
  })

  it('rejects a malformed hash', async () => {
    // Arrange
    const passwordHash = 'bcrypt$whatever'

    // Act
    const matches = await verifyPassword('anything', passwordHash)

    // Assert
    expect(matches).toBe(false)
  })
})
