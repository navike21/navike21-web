import { render, screen } from '@testing-library/react'

import { AboutScreen, type AboutScreenProps } from './AboutScreen'

vi.mock('next/image', () => ({
  default: ({ alt }: { alt: string }) => <span data-alt={alt} />,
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

const PROPS: AboutScreenProps = {
  hero: {
    title: 'Somos navike21.',
    text: 'Un equipo de software que ve el potencial de cada negocio.',
  },
  history: {
    title: 'Un desarrollador que nunca dejó de aprender.',
    text: 'navike21 nació en Chiclayo.',
    mission: 'Crear soluciones digitales.',
    vision: '',
  },
  origin: {
    title: 'Nacimos en Chiclayo y crecimos en Lima.',
    text: 'De marca personal a empresa en 2021.',
    stats: [{ value: '12+', label: 'años creando software' }],
  },
  values: {
    title: 'Lo que somos.',
    items: [{ title: 'Veracidad', text: 'Decimos lo que es, siempre.' }],
  },
  pillars: {
    title: 'Cómo trabajamos en cada proyecto.',
    items: [
      { title: 'Aprender siempre', text: 'Nos mantenemos al día.' },
      { title: 'Contigo después', text: 'Seguimos a tu lado.' },
    ],
  },
  closing: <section aria-label="Conversemos de prueba" />,
}

describe('AboutScreen', () => {
  it('shows the story, the values and the pillars with their texts', () => {
    // Arrange
    stubMedia(false)

    // Act
    const { container } = render(<AboutScreen {...PROPS} />)

    // Assert
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Somos navike21.',
    )
    expect(screen.getByText('navike21.')).toHaveClass('text-gradient-luminous')
    expect(screen.getByText('nunca dejó de aprender.')).toHaveClass(
      'text-gradient-luminous',
    )
    expect(
      container.querySelectorAll('[data-scene="history"] [data-word]'),
    ).toHaveLength(4)
    expect(screen.getByRole('heading', { name: 'Misión' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Visión' })).toBeNull()
    expect(screen.getByText('12+')).toBeInTheDocument()
    expect(screen.getByText('somos.')).toHaveClass('text-gradient-deep')
    expect(
      screen.getByRole('heading', { name: 'Veracidad' }),
    ).toBeInTheDocument()
    expect(screen.getByText('02')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Contigo después' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Conversemos de prueba' }),
    ).toBeInTheDocument()
  })

  it('lets the page show once the motion takes over', () => {
    // Arrange
    stubMedia(true)
    document.documentElement.classList.add('intro-pending')

    // Act
    render(<AboutScreen {...PROPS} />)

    // Assert
    expect(document.documentElement).not.toHaveClass('intro-pending')
  })

  it('leaves the figures out when none is filled in', () => {
    // Arrange
    stubMedia(false)

    // Act
    const { container } = render(
      <AboutScreen {...PROPS} origin={{ ...PROPS.origin, stats: [] }} />,
    )

    // Assert
    expect(container.querySelector('dl')).toBeNull()
  })
})
