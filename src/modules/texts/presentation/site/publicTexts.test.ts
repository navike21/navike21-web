import { defaultTexts } from '../../domain/pageTexts'

const mocks = vi.hoisted(() => ({
  connection: vi.fn<() => Promise<void>>(async () => undefined),
  find: vi.fn<() => Promise<unknown>>(async () => null),
}))

vi.mock('next/server', () => ({ connection: mocks.connection }))
vi.mock('../../composition', () => ({
  getTextDeps: () => ({
    texts: { find: mocks.find, save: vi.fn<() => Promise<void>>() },
  }),
}))

const { loadClosingSection, toClosingSection } = await import('./publicTexts')

describe('toClosingSection', () => {
  it('builds the closing section from the Contacto texts', () => {
    // Act
    const section = toClosingSection(defaultTexts('contact'))

    // Assert
    expect(section).toEqual({
      eyebrow: '¿Quieres algo así?',
      title: { before: '¿', word: 'Conversamos', after: '?' },
      text: 'Cuéntanos de tu negocio y lo que quieres lograr. Te respondemos con claridad desde el primer mensaje.',
      formTitle: 'Escríbenos',
      formNote: 'Te respondemos en horario de atención.',
    })
  })

  it('stays empty when the texts are missing', () => {
    expect(toClosingSection({})).toEqual({
      eyebrow: '',
      title: { before: '', word: '', after: '' },
      text: '',
      formTitle: '',
      formNote: '',
    })
  })
})

describe('loadClosingSection', () => {
  it('reads the saved Contacto texts on each request', async () => {
    // Arrange
    mocks.find.mockResolvedValue({
      texts: { 'closing.eyebrow': 'Antes de irte' },
      updatedAt: new Date(),
    })

    // Act
    const section = await loadClosingSection()

    // Assert
    expect(mocks.connection).toHaveBeenCalled()
    expect(section.eyebrow).toBe('Antes de irte')
    expect(section.formTitle).toBe('Escríbenos')
  })
})
