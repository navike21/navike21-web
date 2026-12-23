import { isAdminPath, siteRoute } from './siteRouting'

describe('siteRoute', () => {
  it.each([
    ['coming_soon', '/', 'coming_soon'],
    ['coming_soon', '/politica-de-privacidad', 'pass'],
    ['coming_soon', '/presentacion', 'pass'],
    ['coming_soon', '/apple-icon', 'pass'],
    ['coming_soon', '/opengraph-image-12o0cb', 'pass'],
    ['maintenance', '/opengraph-image-12o0cb', 'pass'],
    ['coming_soon', '/en-construccion/opengraph-image-1r2k9x', 'pass'],
    ['coming_soon', '/opengraph-image-12o0cb/otra', 'home'],
    ['coming_soon', '/proyectos', 'home'],
    ['coming_soon', '/proyectos/tentaciones', 'home'],
    ['coming_soon', '/servicios', 'home'],
    ['coming_soon', '/mantenimiento', 'home'],
    ['coming_soon', '/en-construccion', 'home'],
    ['coming_soon', '/no-existe', 'home'],
    ['coming_soon', '/proyectoss', 'home'],
    ['maintenance', '/', 'maintenance'],
    ['maintenance', '/politica-de-privacidad', 'maintenance'],
    ['maintenance', '/mantenimiento', 'pass'],
    ['maintenance', '/presentacion', 'pass'],
    ['live', '/', 'pass'],
    ['live', '/proyectos', 'pass'],
    ['live', '/no-existe', 'pass'],
    ['live', '/en-construccion', 'home'],
    ['live', '/mantenimiento', 'home'],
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
