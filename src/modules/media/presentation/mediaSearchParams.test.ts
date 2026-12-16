import { buildMediaHref, parseMediaSearchParams } from './mediaSearchParams'

describe('media search params', () => {
  it('reads the Spanish words in the address', () => {
    // Arrange
    const params = { q: 'tienda', uso: 'sin-texto', orden: 'peso', imagen: 'x' }

    // Act
    const parsed = parseMediaSearchParams(params)

    // Assert
    expect(parsed).toEqual({
      search: 'tienda',
      usage: 'missing_alt',
      sort: 'size',
      selectedId: 'x',
    })
  })

  it('falls back to the defaults for unknown values', () => {
    // Arrange
    const params = { uso: ['raro'], orden: 'x' }

    // Act
    const parsed = parseMediaSearchParams(params)

    // Assert
    expect(parsed).toEqual({
      search: '',
      usage: 'all',
      sort: 'recent',
      selectedId: undefined,
    })
  })

  it('leaves default values out of the address', () => {
    // Arrange
    const query = { search: '', usage: 'all', sort: 'recent' } as const

    // Act
    const hrefs = [
      buildMediaHref(query),
      buildMediaHref({ ...query, search: 'logo', usage: 'unused' }, 'id-1'),
    ]

    // Assert
    expect(hrefs).toEqual([
      '/admin/biblioteca',
      '/admin/biblioteca?q=logo&uso=sin-usar&imagen=id-1',
    ])
  })
})
