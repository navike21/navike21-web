import {
  defaultTexts,
  type PageTexts,
  type TextPage,
} from '../domain/pageTexts'
import type { PageTextRepository, StoredPageTexts } from '../domain/textPorts'
import { loadPageTexts, savePageTexts, textsAdminHref } from './textUseCases'

const fakeRepository = (stored: StoredPageTexts | null = null) => {
  const saved: { page: TextPage; texts: PageTexts }[] = []
  const repository: PageTextRepository = {
    find: async () => stored,
    save: async (page, texts) => {
      saved.push({ page, texts })
    },
  }
  return { repository, saved }
}

describe('loadPageTexts', () => {
  it('shows the design texts until the page is saved', async () => {
    // Arrange
    const { repository } = fakeRepository()

    // Act
    const loaded = await loadPageTexts({ texts: repository }, 'process')

    // Assert
    expect(loaded).toEqual({ texts: defaultTexts('process'), updatedAt: null })
  })

  it('shows the saved texts with their date', async () => {
    // Arrange
    const updatedAt = new Date('2026-12-23T04:00:00Z')
    const { repository } = fakeRepository({
      texts: { 'hero.title': 'Paso a paso, contigo.' },
      updatedAt,
    })

    // Act
    const loaded = await loadPageTexts({ texts: repository }, 'process')

    // Assert
    expect(loaded.texts['hero.title']).toBe('Paso a paso, contigo.')
    expect(loaded.updatedAt).toBe(updatedAt)
  })
})

describe('savePageTexts', () => {
  it('saves the tidied texts of the page', async () => {
    // Arrange
    const { repository, saved } = fakeRepository()
    const input = { ...defaultTexts('contact'), 'hero.title': ' Hablemos. ' }

    // Act
    const result = await savePageTexts({ texts: repository }, 'contact', input)

    // Assert
    expect(result.ok).toBe(true)
    expect(saved).toHaveLength(1)
    expect(saved[0]?.texts['hero.title']).toBe('Hablemos.')
  })

  it('returns the field errors and saves nothing', async () => {
    // Arrange
    const { repository, saved } = fakeRepository()

    // Act
    const result = await savePageTexts({ texts: repository }, 'contact', {})

    // Assert
    expect(result.ok).toBe(false)
    expect(result.ok ? {} : result.error).toHaveProperty(
      'hero.title',
      'Escribe este texto.',
    )
    expect(saved).toHaveLength(0)
  })
})

it('links each page to its tab in the gestor', () => {
  expect(textsAdminHref('about')).toBe('/admin/textos?pagina=nosotros')
})
