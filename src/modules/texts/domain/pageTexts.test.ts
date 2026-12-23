import {
  checkTexts,
  defaultTexts,
  fieldsOf,
  isTextPage,
  mergeTexts,
  pageBySlug,
  splitHighlight,
  TEXT_PAGE_ORDER,
  tidyTexts,
} from './pageTexts'

describe('page text definitions', () => {
  it('gives every field a unique key and a default that passes the checks', () => {
    for (const page of TEXT_PAGE_ORDER) {
      // Arrange
      const keys = fieldsOf(page).map((field) => field.key)

      // Act
      const errors = checkTexts(page, defaultTexts(page))

      // Assert
      expect(new Set(keys).size).toBe(keys.length)
      expect(errors).toEqual({})
    }
  })

  it('finds a page by its tab address and knows its own names', () => {
    expect(pageBySlug('como-trabajamos')).toBe('process')
    expect(pageBySlug('nosotros')).toBe('about')
    expect(pageBySlug('blog')).toBeNull()
    expect(pageBySlug(['inicio'])).toBeNull()
    expect(isTextPage('contact')).toBe(true)
    expect(isTextPage('blog')).toBe(false)
  })
})

describe('mergeTexts', () => {
  it('lays the saved texts over the design and drops keys the page no longer has', () => {
    // Arrange
    const saved = { 'hero.title': 'Somos navike21, de verdad.', 'old.key': 'x' }

    // Act
    const texts = mergeTexts('about', saved)

    // Assert
    expect(texts['hero.title']).toBe('Somos navike21, de verdad.')
    expect(texts['mission']).toBe(defaultTexts('about')['mission'])
    expect(texts).not.toHaveProperty('old.key')
    expect(mergeTexts('about', null)).toEqual(defaultTexts('about'))
  })
})

describe('tidyTexts', () => {
  it('trims the values and fills missing fields with an empty text', () => {
    // Act
    const texts = tidyTexts('contact', {
      'hero.title': '  Hola.  ',
      extra: 'y',
    })

    // Assert
    expect(texts['hero.title']).toBe('Hola.')
    expect(texts['hero.text']).toBe('')
    expect(texts).not.toHaveProperty('extra')
  })
})

describe('checkTexts', () => {
  it('asks for required texts and respects the limits', () => {
    // Arrange
    const texts = {
      ...defaultTexts('home'),
      'hero.eyebrow': '',
      'manifesto.title': 'x'.repeat(121),
      'stats.3.value': '',
    }

    // Act
    const errors = checkTexts('home', texts)

    // Assert
    expect(errors).toEqual({
      'hero.eyebrow': 'Escribe este texto.',
      'manifesto.title': 'Usa 120 caracteres o menos.',
    })
  })

  it('accepts only the listed destinations for the button', () => {
    const errors = checkTexts('home', {
      ...defaultTexts('home'),
      'hero.ctaTarget': 'blog',
    })
    expect(errors).toEqual({
      'hero.ctaTarget': 'Elige una opción de la lista.',
    })
  })

  it('checks that the gradient word is one word and is in the title', () => {
    const base = defaultTexts('home')
    expect(
      checkTexts('home', { ...base, 'hero.highlight': 'tu negocio' }),
    ).toEqual({ 'hero.highlight': 'Escribe una sola palabra.' })
    expect(checkTexts('home', { ...base, 'hero.highlight': 'futuro' })).toEqual(
      { 'hero.highlight': 'Esa palabra no está en el titular.' },
    )
    expect(
      checkTexts('contact', {
        ...defaultTexts('contact'),
        'closing.title': '¿Hablamos?',
      }),
    ).toEqual({ 'closing.highlight': 'Esa palabra no está en el titular.' })
  })
})

describe('splitHighlight', () => {
  it('splits a title around its word, or leaves it whole', () => {
    expect(
      splitHighlight('Vemos el potencial de tu negocio.', 'potencial'),
    ).toEqual({
      before: 'Vemos el ',
      word: 'potencial',
      after: ' de tu negocio.',
    })
    expect(splitHighlight('Hola.', 'adiós')).toEqual({
      before: 'Hola.',
      word: '',
      after: '',
    })
    expect(splitHighlight('Hola.', '')).toEqual({
      before: 'Hola.',
      word: '',
      after: '',
    })
  })
})
