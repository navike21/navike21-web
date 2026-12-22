import { isAdminPath, siteRoute } from './siteRouting'

describe('siteRoute', () => {
  it.each([
    ['coming_soon', '/', 'pass'],
    ['coming_soon', '/politica-de-privacidad', 'pass'],
    ['coming_soon', '/presentacion', 'pass'],
    ['coming_soon', '/proyectos', 'home'],
    ['coming_soon', '/proyectos/tentaciones', 'home'],
    ['coming_soon', '/servicios', 'home'],
    ['coming_soon', '/mantenimiento', 'home'],
    ['coming_soon', '/no-existe', 'pass'],
    ['coming_soon', '/proyectoss', 'pass'],
    ['maintenance', '/', 'maintenance'],
    ['maintenance', '/mantenimiento', 'pass'],
    ['maintenance', '/presentacion', 'pass'],
    ['live', '/proyectos', 'pass'],
  ] as const)('in %s mode sends %s to %s', (mode, pathname, expected) => {
    // Arrange
    const path = pathname

    // Act
    const route = siteRoute(mode, path)

    // Assert
    expect(route).toBe(expected)
  })
})

describe('isAdminPath', () => {
  it.each([
    ['/admin', true],
    ['/admin/iniciar-sesion', true],
    ['/administracion', false],
    ['/', false],
    [null, false],
  ])('%s is the content manager: %s', (pathname, expected) => {
    // Arrange
    const path = pathname

    // Act
    const result = isAdminPath(path)

    // Assert
    expect(result).toBe(expected)
  })
})
