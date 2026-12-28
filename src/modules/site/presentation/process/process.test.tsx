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

/*
 * happy-dom has SVG transform lists without consolidate(), which GSAP reads
 * before it moves an SVG part (the cursor, the bars). Browsers have it.
 */
beforeAll(() => {
  const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
  const list: object = Object.getPrototypeOf(rect.transform.baseVal)
  if (!('consolidate' in list))
    Object.defineProperty(list, 'consolidate', {
      value: () => ({ matrix: { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 } }),
    })
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.classList.remove('intro-pending')
})

const PROPS: ProcessScreenProps = {
  hero: {
    title: 'Contigo, paso a paso.',
    text: 'Un proceso claro, con entregables que apruebas en cada etapa.',
  },
  statement:
    'No empezamos por el código. Empezamos por entender tu negocio, a tus clientes.',
  steps: {
    title: 'Cuatro pasos, y en cada uno tú decides.',
    items: [
      { title: 'Escuchamos', text: 'Conversamos sobre tu negocio.' },
      { title: 'Diseñamos', text: 'Te mostramos cómo se verá.' },
      { title: 'Construimos', text: 'Desarrollamos por etapas.' },
      { title: 'Te acompañamos', text: 'Publicamos y seguimos contigo.' },
    ],
  },
  deliverables: {
    title: 'Algo concreto en cada etapa.',
    items: [
      { title: 'Plan y alcance', text: 'Por escrito.', mark: 'Lo apruebas' },
      { title: 'Avances semanales', text: 'Un enlace.', mark: '' },
    ],
  },
  principles: {
    title: 'Socios, no proveedores.',
    items: [{ title: 'Hablamos claro', text: 'Sin letra chica.' }],
  },
  closing: <section aria-label="Conversemos de prueba" />,
}

describe('ProcessScreen', () => {
  it('shows the phrase, every step with its drawing, what you get and how we work', () => {
    // Arrange
    stubMedia(false)

    // Act
    const { container } = render(<ProcessScreen {...PROPS} />)

    // Assert
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Contigo, paso a paso.',
    )
    expect(screen.getByText('entender')).toHaveClass('text-gradient-luminous')
    const steps = screen.getByRole('region', { name: 'Los pasos' })
    expect(within(steps).getByRole('heading', { level: 2 })).toHaveTextContent(
      'Cuatro pasos, y en cada uno tú decides.',
    )
    expect(within(steps).getByText('decides.')).toHaveClass(
      'text-gradient-deep',
    )
    expect(within(steps).getByText('Paso 02 de 04')).toBeInTheDocument()
    expect(
      within(steps).getByRole('heading', { level: 3, name: 'Te acompañamos' }),
    ).toBeInTheDocument()
    expect(container.querySelectorAll('[data-step-art] svg')).toHaveLength(4)
    expect(within(steps).getByText('plan por escrito')).toBeInTheDocument()
    expect(within(steps).getByText('soporte y mejoras')).toBeInTheDocument()
    expect(container.querySelector('[data-steps-stage]')).not.toHaveAttribute(
      'data-pinned',
    )
    expect(screen.getByText('concreto')).toHaveClass('text-gradient-luminous')
    expect(screen.getByText('Lo apruebas')).toBeInTheDocument()
    expect(container.querySelectorAll('[data-mark-check]')).toHaveLength(1)
    expect(screen.getByText('Socios,')).toHaveClass('text-gradient-luminous')
    expect(
      screen.getByRole('heading', { name: 'Hablamos claro' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Conversemos de prueba' }),
    ).toBeInTheDocument()
  })

  it('leaves the phrase out when the gestor has it blank', () => {
    // Arrange
    stubMedia(false)

    // Act
    render(<ProcessScreen {...PROPS} statement="" />)

    // Assert
    expect(screen.queryByText('entender')).not.toBeInTheDocument()
  })

  it('pins the steps on wide screens and marks the first one in the list', () => {
    // Arrange
    stubMedia(true)
    document.documentElement.classList.add('intro-pending')

    // Act
    const { container, unmount } = render(<ProcessScreen {...PROPS} />)

    // Assert
    expect(document.documentElement).not.toHaveClass('intro-pending')
    const stage = container.querySelector('[data-steps-stage]')
    expect(stage).toHaveAttribute('data-pinned', 'on')
    const items = container.querySelectorAll<HTMLElement>('[data-step-item]')
    expect(items).toHaveLength(4)
    expect(items[0]?.style.opacity).toBe('1')

    // Act
    unmount()

    // Assert
    expect(stage).not.toHaveAttribute('data-pinned')
  })
})
