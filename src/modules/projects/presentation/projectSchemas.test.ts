import { projectContentSchema } from './projectSchemas'

const COVER_ID = '1f6f3d2c-1111-4c3d-9a0a-0a1b2c3d4e5f'

const VALID = {
  title: '  Tentaciones Gourmet ',
  slug: 'tentaciones-gourmet',
  client: 'Tentaciones Gourmet',
  category: 'web',
  workType: 'E-commerce',
  yearFrom: 2024,
  yearTo: 2026,
  summary: 'Tienda en línea.',
  siteUrl: '',
  coverMediaId: COVER_ID,
  sections: [
    { id: 's1', kind: 'quote', quote: 'Excelente.', author: 'Ana', role: '' },
  ],
  galleryMediaIds: [COVER_ID],
  seoTitle: '',
  seoDescription: '',
}

const issuesOf = (input: unknown): Record<string, string> => {
  const result = projectContentSchema.safeParse(input)
  return result.success
    ? {}
    : Object.fromEntries(
        result.error.issues.map((issue) => [
          issue.path.join('.'),
          issue.message,
        ]),
      )
}

describe('project content schema', () => {
  it('trims text and turns an empty site into no site', () => {
    // Arrange
    const input = VALID

    // Act
    const result = projectContentSchema.parse(input)

    // Assert
    expect(result.title).toBe('Tentaciones Gourmet')
    expect(result.siteUrl).toBeNull()
  })

  it('asks for a full https address for the client site', () => {
    // Arrange
    const input = { ...VALID, siteUrl: 'tentaciones.pe' }

    // Act
    const issues = issuesOf(input)

    // Assert
    expect(issues['siteUrl']).toBe(
      'Escribe la dirección completa, con https://',
    )
  })

  it('asks for a title and a clean web address', () => {
    // Arrange
    const input = { ...VALID, title: ' ', slug: 'Tentaciones Gourmet' }

    // Act
    const issues = issuesOf(input)

    // Assert
    expect(issues['title']).toBe('Escribe el título del proyecto.')
    expect(issues['slug']).toBe('Usa solo minúsculas, números y guiones.')
  })

  it('refuses an end year before the start year', () => {
    // Arrange
    const input = { ...VALID, yearFrom: 2026, yearTo: 2024 }

    // Act
    const issues = issuesOf(input)

    // Assert
    expect(issues['yearTo']).toBe(
      'El año final no puede ser anterior al inicial.',
    )
  })

  it('points to the field inside a section', () => {
    // Arrange
    const input = {
      ...VALID,
      sections: [
        { id: 's1', kind: 'challenge', title: 'x'.repeat(121), body: '' },
      ],
    }

    // Act
    const issues = issuesOf(input)

    // Assert
    expect(issues['sections.0.title']).toBe(
      'Título de la sección: usa como máximo 120 caracteres.',
    )
  })
})
