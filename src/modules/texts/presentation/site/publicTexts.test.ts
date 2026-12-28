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

const {
  loadClosingSection,
  loadHomeTexts,
  loadProcessTexts,
  toClosingSection,
  toHomeTexts,
  toAboutTexts,
  toContactTexts,
  toProcessTexts,
} = await import('./publicTexts')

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
      formNote: 'Te respondemos en menos de un día hábil.',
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
    expect(texts.stats[2]).toEqual({
      value: '40+',
      label: 'proyectos entregados',
    })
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

describe('toProcessTexts', () => {
  it('groups the Cómo trabajamos texts by section', () => {
    // Act
    const texts = toProcessTexts(defaultTexts('process'))

    // Assert
    expect(texts.hero.title).toBe('Contigo, paso a paso.')
    expect(texts.statement).toContain('Empezamos por entender tu negocio')
    expect(texts.steps.title).toBe('Cuatro pasos, y en cada uno tú decides.')
    expect(texts.steps.items).toHaveLength(4)
    expect(texts.deliverables.items.map((item) => item.mark)).toEqual([
      'Lo apruebas',
      'Lo apruebas',
      'Lo pruebas cada semana',
      'Seguimos contigo',
    ])
    expect(texts.deliverables.title).toBe('Algo concreto en cada etapa.')
    expect(texts.deliverables.items.map((item) => item.title)).toEqual([
      'Plan y alcance',
      'Diseño para aprobar',
      'Avances semanales',
      'Publicación y soporte',
    ])
    expect(texts.principles.items).toHaveLength(3)
  })

  it('shows the short text of each step here, as on Inicio', () => {
    // Arrange
    const saved = {
      'steps.title': 'Cuatro pasos.',
      'steps.1.title': 'Escuchamos',
      'steps.1.text': 'Corto.',
      'steps.1.detail': 'Con más detalle.',
      'steps.2.title': 'Diseñamos',
      'steps.2.text': 'Solo corto.',
      'deliverables.1.title': 'Plan y alcance',
      'deliverables.1.mark': 'Lo apruebas',
      'hero.statement': 'No empezamos por el código.',
    }

    // Act
    const process = toProcessTexts(saved)
    const home = toHomeTexts({}, saved)

    // Assert
    expect(process.steps.title).toBe('Cuatro pasos.')
    expect(process.steps.items.map((step) => step.text)).toEqual([
      'Corto.',
      'Solo corto.',
    ])
    expect(home.steps.map((step) => step.text)).toEqual([
      'Corto.',
      'Solo corto.',
    ])
    expect(process.statement).toBe('No empezamos por el código.')
    expect(process.deliverables.items[0]?.mark).toBe('Lo apruebas')
  })

  it('drops empty items and reads the page on each request', async () => {
    // Arrange
    mocks.find.mockResolvedValue(null)

    // Act
    const empty = toProcessTexts({})
    const loaded = await loadProcessTexts()

    // Assert
    expect(empty.deliverables.items).toEqual([])
    expect(empty.hero).toEqual({ title: '', text: '' })
    expect(loaded.principles.title).toBe('Socios, no proveedores.')
  })
})

describe('toAboutTexts', () => {
  it('groups the Nosotros texts by section', () => {
    // Act
    const texts = toAboutTexts(defaultTexts('about'))

    // Assert
    expect(texts.hero.title).toBe('Somos navike21.')
    expect(texts.history.mission).toContain('pymes y emprendedores')
    expect(texts.origin.stats).toEqual([
      { value: '12+', label: 'años creando software' },
      { value: '2021', label: 'empresa formal' },
    ])
    expect(texts.values.items).toHaveLength(4)
    expect(texts.pillars.items).toHaveLength(5)
    expect(texts.pillars.items[4]?.title).toBe('Contigo después')
  })

  it('drops the figures and items left blank', () => {
    // Act
    const texts = toAboutTexts({ 'origin.stats.2.value': '2021' })

    // Assert
    expect(texts.origin.stats).toEqual([{ value: '2021', label: '' }])
    expect(texts.values.items).toEqual([])
    expect(texts.hero.title).toBe('')
  })
})

describe('toContactTexts', () => {
  it('groups the Contacto texts and the Gracias screen', () => {
    // Act
    const texts = toContactTexts(defaultTexts('contact'))

    // Assert
    expect(texts.hero.title).toBe('Conversemos.')
    expect(texts.form).toEqual({
      title: 'Escríbenos',
      note: 'Te respondemos en menos de un día hábil.',
    })
    expect(texts.next.items.map((item) => item.title)).toEqual([
      'Te escribimos',
      'Conversamos',
      'Te proponemos',
    ])
    expect(texts.thanks.title).toBe('Gracias, ya tenemos tu mensaje.')
  })
})
