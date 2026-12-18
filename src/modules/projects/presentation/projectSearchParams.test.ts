import { formatPublishedDay, formatUpdatedAt } from './projectLabels'
import {
  buildProjectsHref,
  categoryFromParam,
  parseProjectSearchParams,
  publicProjectsHref,
} from './projectSearchParams'

describe('project search params', () => {
  it('reads the filters from the address in Spanish', () => {
    // Arrange
    const params = { estado: 'borradores', categoria: 'marca', q: ['gourmet'] }

    // Act
    const filters = parseProjectSearchParams(params)

    // Assert
    expect(filters).toEqual({
      status: 'draft',
      category: 'brand',
      search: 'gourmet',
    })
  })

  it('falls back to every project for unknown values', () => {
    // Arrange
    const params = { estado: 'otro', categoria: 'nada' }

    // Act
    const filters = parseProjectSearchParams(params)

    // Assert
    expect(filters).toEqual({ status: 'all', category: null, search: '' })
  })

  it('builds the address back from the filters', () => {
    // Arrange
    const filters = {
      status: 'published',
      category: 'web',
      search: 'tienda',
    } as const

    // Act
    const hrefs = [
      buildProjectsHref(filters),
      buildProjectsHref({ status: 'all', category: null, search: '' }),
    ]

    // Assert
    expect(hrefs).toEqual([
      '/admin/proyectos?estado=publicados&categoria=web&q=tienda',
      '/admin/proyectos',
    ])
  })
})

describe('project labels', () => {
  it('shows the time for today and the day otherwise, in Lima', () => {
    // Arrange
    const now = new Date('2026-12-15T17:00:00Z')

    // Act
    const today = formatUpdatedAt(new Date('2026-12-15T14:12:00Z'), now)
    const earlier = formatUpdatedAt(new Date('2026-12-02T14:12:00Z'), now)

    // Assert
    expect(today).toMatch(/^Hoy, 9:12/)
    expect(earlier).toBe(formatPublishedDay(new Date('2026-12-02T14:12:00Z')))
    expect(earlier).toContain('2026')
  })
})

describe('public category filter', () => {
  it('reads the category from its Spanish name and builds its address', () => {
    // Arrange
    const param = ['marca']

    // Act
    const category = categoryFromParam(param)

    // Assert
    expect(category).toBe('brand')
    expect(categoryFromParam('otra')).toBeNull()
    expect(publicProjectsHref(category)).toBe('/proyectos?categoria=marca')
    expect(publicProjectsHref(null)).toBe('/proyectos')
  })
})
