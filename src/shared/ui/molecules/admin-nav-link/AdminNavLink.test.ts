import { isActivePath } from './AdminNavLink'

describe('isActivePath', () => {
  it('marks the admin home only on its exact path', () => {
    // Arrange
    const pathname = '/admin/usuarios'

    // Act
    const active = isActivePath(pathname, '/admin')

    // Assert
    expect(active).toBe(false)
  })

  it('marks a section active on its nested pages', () => {
    // Arrange
    const pathname = '/admin/usuarios/123'

    // Act
    const active = isActivePath(pathname, '/admin/usuarios')

    // Assert
    expect(active).toBe(true)
  })
})
