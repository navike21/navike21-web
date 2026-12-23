import { render, screen, within } from '@testing-library/react'

import { ProcessScreen, type ProcessScreenProps } from './ProcessScreen'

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

const PROPS: ProcessScreenProps = {
  hero: {
    title: 'Contigo, paso a paso.',
    text: 'Un proceso claro, con entregables que apruebas en cada etapa.',
  },
  steps: [
    { title: 'Escuchamos', text: 'Conversamos sobre tu negocio.' },
    { title: 'Diseñamos', text: 'Te mostramos cómo se verá.' },
  ],
  deliverables: {
    title: 'Algo concreto en cada etapa.',
    items: [{ title: 'Plan y alcance', text: 'Por escrito.' }],
  },
  principles: {
    title: 'Socios, no proveedores.',
    items: [{ title: 'Hablamos claro', text: 'Sin letra chica.' }],
  },
  closing: <section aria-label="Conversemos de prueba" />,
}

describe('ProcessScreen', () => {
  it('shows the steps, what you get and how we work, with every step text', () => {
    // Arrange
    stubMedia(false)

    // Act
    const { container } = render(<ProcessScreen {...PROPS} />)

    // Assert
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Contigo, paso a paso.',
    )
    expect(screen.getByText('paso')).toBeInTheDocument()
    const steps = screen.getByRole('region', { name: 'Los pasos' })
    expect(
      within(steps).getByText('Te mostramos cómo se verá.', {
        selector: 'li p',
      }),
    ).toBeInTheDocument()
    expect(container.querySelector('[data-scene="steps"]')).not.toHaveAttribute(
      'data-panels',
    )
    expect(screen.getByText('concreto')).toHaveClass('text-gradient-luminous')
    expect(
      screen.getByRole('heading', { name: 'Plan y alcance' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Socios,')).toHaveClass('text-gradient-luminous')
    expect(
      screen.getByRole('heading', { name: 'Hablamos claro' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Conversemos de prueba' }),
    ).toBeInTheDocument()
  })

  it('pins the steps and shows the big title of the step in front with motion', () => {
    // Arrange
    stubMedia(true)
    document.documentElement.classList.add('intro-pending')

    // Act
    const { container } = render(<ProcessScreen {...PROPS} />)

    // Assert
    expect(document.documentElement).not.toHaveClass('intro-pending')
    const section = container.querySelector('[data-scene="steps"]')
    expect(section).toHaveAttribute('data-panels', 'on')
    const panels = container.querySelectorAll('[data-panel]')
    expect(panels[0]).toHaveAttribute('data-state', 'active')
    expect(panels[0]).toHaveTextContent('Paso 01 de 02')
    expect(panels[1]).toHaveAttribute('data-state', 'idle')
  })
})
