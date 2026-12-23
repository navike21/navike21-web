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

const { loadClosingSection, loadHomeTexts, toClosingSection, toHomeTexts } =
  await import('./publicTexts')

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

describe('toHomeTexts', () => {
  it('groups the Inicio texts by section, with the steps of Cómo trabajamos', () => {
    // Act
    const texts = toHomeTexts(defaultTexts('home'), defaultTexts('process'))

    // Assert
    expect(texts.hero).toEqual({
      eyebrow: 'navike21 · Software, diseño y marketing',
      title: {
        before: 'Vemos el ',
        word: 'potencial',
        after: ' de tu negocio.',
      },
      text: 'Software, diseño y marketing para pymes y emprendedores que quieren crecer en digital, con un equipo que trata tu proyecto como propio.',
      cta: { label: 'Ver proyectos', href: '/proyectos' },
    })
    expect(texts.steps.map((step) => step.title)).toEqual([
      'Escuchamos',
      'Diseñamos',
      'Construimos',
      'Te acompañamos',
    ])
    expect(texts.stats[2]).toEqual({ value: '', label: 'proyectos entregados' })
    expect(texts.sections.projects).toBe(
      'Proyectos reales, contados sin adornos.',
    )
    expect(texts.story.title).toBe('Nacimos en Chiclayo. Crecimos en Lima.')
  })

  it('sends the button where the gestor says, and drops empty steps', () => {
    // Act
    const services = toHomeTexts({ 'hero.ctaTarget': 'services' }, {})
    const contact = toHomeTexts({ 'hero.ctaTarget': 'contact' }, {})

    // Assert
    expect(services.hero.cta.href).toBe('/servicios')
    expect(contact.hero.cta.href).toBe('#conversemos')
    expect(contact.steps).toEqual([])
    expect(contact.manifesto).toEqual({ title: '', text: '' })
  })

  it('reads Inicio and Cómo trabajamos on each request', async () => {
    // Arrange
    mocks.find.mockResolvedValue(null)

    // Act
    const texts = await loadHomeTexts()

    // Assert
    expect(texts.hero.cta.label).toBe('Ver proyectos')
    expect(texts.steps).toHaveLength(4)
  })
})
