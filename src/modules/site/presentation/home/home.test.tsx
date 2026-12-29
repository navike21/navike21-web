import { fireEvent, render, screen, within } from '@testing-library/react'

import { highlightParts, HighlightedText } from './highlight'
import { HomeScreen, type HomeScreenProps } from './HomeScreen'
import { splitStoryTitle } from './HomeStory'
import { HorizontalLane, laneIndex, pinTop } from './HorizontalLane'

vi.mock('next/image', () => ({
  default: ({ alt, 'data-parallax': parallax }: Record<string, string>) => (
    <span data-alt={alt} data-parallax={parallax} />
  ),
}))

/** Answers every media query as allowed or not. */
const stubMedia = (matches: boolean): void => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
}

afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.classList.remove('intro-pending')
})

const PROPS: HomeScreenProps = {
  hero: {
    eyebrow: 'navike21 · Software, diseño y marketing',
    title: {
      before: 'Vemos el ',
      word: 'potencial',
      after: ' de tu negocio.',
    },
    text: 'Software, diseño y marketing para pymes.',
    cta: { label: 'Ver proyectos', href: '/proyectos' },
  },
  manifesto: {
    number: '02',
    title: 'Software hecho por personas, para que tu negocio crezca contigo.',
    text: 'No vendemos plantillas.',
  },
  services: <section aria-label="Servicios de prueba" />,
  process: {
    number: '04',
    title: 'Contigo, paso a paso.',
    steps: [
      { title: 'Escuchamos', text: 'Entendemos tu negocio.' },
      { title: 'Diseñamos', text: 'Te mostramos cómo se verá.' },
    ],
  },
  projects: null,
  trust: {
    number: '05',
    stats: [
      { value: '12+', label: 'años creando software' },
      { value: '', label: 'proyectos entregados' },
    ],
  },
  clients: [
    { name: 'Tentaciones Gourmet', logo: null },
    {
      name: 'Colegio La Unión',
      logo: { url: 'https://x/logo.png', alt: '', width: 200, height: 80 },
    },
  ],
  spot: { number: '06' },
  story: {
    number: '07',
    title: 'Nacimos en Chiclayo. Crecimos en Lima.',
    text: 'Un desarrollador que nunca dejó de aprender.',
  },
  closing: <section aria-label="Conversemos de prueba" />,
}

describe('highlightParts', () => {
  it('splits the text around each phrase, in order', () => {
    expect(
      highlightParts('Software hecho por personas, que crezca contigo.', [
        'crezca',
        'personas',
      ]),
    ).toEqual([
      { text: 'Software hecho por ', highlighted: false },
      { text: 'personas', highlighted: true },
      { text: ', que ', highlighted: false },
      { text: 'crezca', highlighted: true },
      { text: ' contigo.', highlighted: false },
    ])
  })

  it('ignores phrases that are no longer in the text, and overlapping ones', () => {
    expect(
      highlightParts('Contigo, paso a paso.', [
        '',
        'crecer',
        'paso a paso.',
        'paso a paso',
      ]),
    ).toEqual([
      { text: 'Contigo, ', highlighted: false },
      { text: 'paso a paso.', highlighted: true },
    ])
  })

  it('draws the phrase with the deep gradient on light backgrounds', () => {
    // Act
    render(
      <p>
        <HighlightedText text="Hola mundo" phrases={['mundo']} tone="light" />
      </p>,
    )

    // Assert
    expect(screen.getByText('mundo')).toHaveClass('text-gradient-deep')
  })
})

describe('splitStoryTitle', () => {
  it('keeps the second sentence apart for the gradient', () => {
    expect(splitStoryTitle('Nacimos en Chiclayo. Crecimos en Lima.')).toEqual({
      first: 'Nacimos en Chiclayo.',
      rest: 'Crecimos en Lima.',
    })
    expect(splitStoryTitle('Una sola frase')).toEqual({
      first: 'Una sola frase',
      rest: '',
    })
  })
})

describe('laneIndex', () => {
  it('names the card in front from the progress along the lane', () => {
    expect(laneIndex(0, 4)).toBe(0)
    expect(laneIndex(0.5, 4)).toBe(2)
    expect(laneIndex(1, 4)).toBe(3)
    expect(laneIndex(1.4, 4)).toBe(3)
    expect(laneIndex(-1, 4)).toBe(0)
  })
})

const block = (height: number): HTMLElement => {
  const element = document.createElement('div')
  Object.defineProperty(element, 'offsetHeight', { value: height })
  return element
}

describe('pinTop', () => {
  it('centres the block in the room under the header', () => {
    // Arrange
    const header = document.createElement('header')
    Object.defineProperty(header, 'offsetHeight', { value: 89 })
    document.body.append(header)
    vi.stubGlobal('innerHeight', 683)

    // Act
    const top = pinTop(block(500))

    // Assert
    expect(top).toBe(89 + 47)
    header.remove()
    vi.unstubAllGlobals()
  })

  it('keeps a small gap when the block is taller than the room', () => {
    // Arrange
    vi.stubGlobal('innerHeight', 600)

    // Act
    const top = pinTop(block(900))

    // Assert
    expect(top).toBe(16)
    vi.unstubAllGlobals()
  })
})

describe('HorizontalLane', () => {
  it('counts the cards and follows the finger along the row', () => {
    // Arrange
    stubMedia(false)
    const { container } = render(
      <HorizontalLane label="Servicios" count={4}>
        <li>Uno</li>
        <li>Dos</li>
      </HorizontalLane>,
    )
    const viewport = container.querySelector<HTMLElement>('[data-viewport]')
    if (!viewport) throw new Error('missing viewport')
    Object.defineProperties(viewport, {
      scrollWidth: { value: 1000 },
      clientWidth: { value: 400 },
      scrollLeft: { value: 600, writable: true },
    })

    // Act
    fireEvent.scroll(viewport)

    // Assert
    expect(screen.getByRole('list', { name: 'Servicios' })).toBeInTheDocument()
    expect(container).toHaveTextContent('04 / 04')
  })

  it('hides the counter for a single card', () => {
    // Arrange
    stubMedia(false)

    // Act
    const { container } = render(
      <HorizontalLane label="Proyectos" count={1}>
        <li>Uno</li>
      </HorizontalLane>,
    )

    // Assert
    expect(container).not.toHaveTextContent('/')
  })
})

describe('HomeScreen', () => {
  it('shows every chapter of Inicio with the texts of the gestor', () => {
    // Arrange
    stubMedia(false)

    // Act
    render(<HomeScreen {...PROPS} />)

    // Assert
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Vemos el potencial de tu negocio.',
    )
    expect(screen.getByText('potencial')).toHaveClass('text-gradient-luminous')
    expect(screen.getByRole('link', { name: 'Ver proyectos' })).toHaveAttribute(
      'href',
      '/proyectos',
    )
    expect(screen.getByText('02 — Manifiesto')).toBeInTheDocument()
    expect(screen.getByText('personas')).toHaveClass('text-gradient-luminous')
    expect(
      screen.getByRole('region', { name: 'Servicios de prueba' }),
    ).toBeInTheDocument()
    expect(screen.getByText('paso a paso.')).toHaveClass('text-gradient-deep')
    expect(screen.getByText('Te mostramos cómo se verá.')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Ver cómo trabajamos/ }),
    ).toHaveAttribute('href', '/como-trabajamos')
    expect(screen.getByRole('link', { name: /Conócenos/ })).toHaveAttribute(
      'href',
      '/nosotros',
    )
    expect(screen.getByText('12+')).toBeInTheDocument()
    expect(
      screen.getByText('proyectos entregados · dato por confirmar'),
    ).toBeInTheDocument()
    const clients = screen.getByRole('list', {
      name: 'Clientes con trabajo entregado',
    })
    expect(within(clients).getByText('Tentaciones Gourmet')).toBeInTheDocument()
    expect(
      clients.querySelector('[data-alt="Colegio La Unión"]'),
    ).not.toBeNull()
    expect(screen.getByText('Lima.')).toHaveClass('text-gradient-luminous')
    expect(screen.getByText('06 — Ya estamos en línea')).toBeInTheDocument()
    expect(screen.getByLabelText('Ya estamos en línea')).toHaveAttribute(
      'preload',
      'none',
    )
    expect(
      screen.getByRole('link', { name: /Ver el video en su página/ }),
    ).toHaveAttribute('href', '/ya-estamos-en-linea')
    expect(
      screen.getByRole('region', { name: 'Conversemos de prueba' }),
    ).toBeInTheDocument()
  })

  it('takes the second button to the form when it points to contact', () => {
    // Arrange
    stubMedia(false)

    // Act
    render(
      <HomeScreen
        {...PROPS}
        hero={{
          ...PROPS.hero,
          cta: { label: 'Escríbenos', href: '#conversemos' },
        }}
        story={{ ...PROPS.story, title: 'Una sola frase' }}
      />,
    )

    // Assert
    expect(screen.getByRole('link', { name: 'Escríbenos' })).toHaveAttribute(
      'href',
      '#conversemos',
    )
    expect(
      screen.getByRole('heading', { name: 'Una sola frase' }),
    ).toBeVisible()
  })

  it('runs the scroll scenes when motion is allowed', () => {
    // Arrange
    stubMedia(true)
    document.documentElement.classList.add('intro-pending')

    // Act
    const { container } = render(<HomeScreen {...PROPS} />)

    // Assert
    expect(document.documentElement).not.toHaveClass('intro-pending')
    const steps = container.querySelectorAll('[data-step]')
    expect(steps[0]).toHaveAttribute('data-state', 'active')
    expect(steps[1]).toHaveAttribute('data-state', 'idle')
  })
})
