import type { ProjectContent } from '../domain/project'
import {
  moveItem,
  newSection,
  sectionPreview,
  sectionTitle,
  toEditorContent,
  withTitle,
  yearOptions,
} from './editorState'
import { applyPickTo, pickedIdsFor } from './ProjectEditor'

const CONTENT: ProjectContent = {
  title: 'Proyecto sin título',
  slug: 'proyecto-sin-titulo',
  client: '',
  category: 'web',
  workType: '',
  yearFrom: 2026,
  yearTo: null,
  summary: '',
  siteUrl: null,
  coverMediaId: 'cover-1',
  logoMediaId: null,
  sections: [
    { id: 's1', kind: 'solution', title: '', body: '', mediaId: 'img-1' },
  ],
  galleryMediaIds: ['g1', 'g2'],
  seoTitle: '',
  seoDescription: '',
}

describe('project editor state', () => {
  it('lets the address follow the title until it is edited', () => {
    // Arrange
    const content = toEditorContent(CONTENT)

    // Act
    const following = withTitle(content, 'Tentaciones Gourmet', true)
    const fixed = withTitle(content, 'Tentaciones Gourmet', false)

    // Assert
    expect(following.slug).toBe('tentaciones-gourmet')
    expect(fixed.slug).toBe('proyecto-sin-titulo')
    expect(content.siteUrl).toBe('')
  })

  it('moves an item and ignores moves past either end', () => {
    // Arrange
    const items = ['a', 'b', 'c']

    // Act
    const moved = moveItem(items, 2, 0)
    const ignored = moveItem(items, 0, -1)

    // Assert
    expect(moved).toEqual(['c', 'a', 'b'])
    expect(ignored).toBe(items)
  })

  it('previews each kind of section in one line', () => {
    // Arrange
    const results = {
      ...newSection('results', 'r1'),
      kind: 'results' as const,
      title: 'Cifras',
      note: '',
      items: [
        { value: '+38 %', label: 'de pedidos' },
        { value: '', label: 'vacía' },
      ],
    }
    const quote = {
      id: 'q1',
      kind: 'quote' as const,
      quote: 'Excelente.',
      author: 'Ana',
      role: '',
    }

    // Act
    const previews = [sectionPreview(results), sectionPreview(quote)]

    // Assert
    expect(previews).toEqual(['+38 % de pedidos', '«Excelente.»'])
    expect(sectionTitle(quote)).toBe('Ana')
  })

  it('offers years from next year back to 2000', () => {
    // Arrange
    const now = new Date('2026-12-15T12:00:00Z')

    // Act
    const years = yearOptions(now)

    // Assert
    expect(years[0]).toBe(2027)
    expect(years.at(-1)).toBe(2000)
  })

  it('knows which images the picker starts with', () => {
    // Arrange
    const content = toEditorContent(CONTENT)

    // Act
    const picked = [
      pickedIdsFor({ kind: 'cover' }, content),
      pickedIdsFor({ kind: 'gallery' }, content),
      pickedIdsFor({ kind: 'section', sectionId: 's1' }, content),
    ]

    // Assert
    expect(picked).toEqual([['cover-1'], [], ['img-1']])
  })

  it('adds new gallery photos without repeating them', () => {
    // Arrange
    const content = toEditorContent(CONTENT)

    // Act
    const changes = applyPickTo({ kind: 'gallery' }, content, ['g2', 'g3'])

    // Assert
    expect(changes).toEqual({ galleryMediaIds: ['g1', 'g2', 'g3'] })
  })

  it('sets the cover and the image of a section', () => {
    // Arrange
    const content = toEditorContent(CONTENT)

    // Act
    const cover = applyPickTo({ kind: 'cover' }, content, ['new'])
    const section = applyPickTo(
      { kind: 'section', sectionId: 's1' },
      content,
      [],
    )

    // Assert
    expect(cover).toEqual({ coverMediaId: 'new' })
    expect(section.sections?.[0]).toMatchObject({ mediaId: null })
  })
})
