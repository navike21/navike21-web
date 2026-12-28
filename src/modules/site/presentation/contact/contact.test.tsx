import type { PublicSiteSettings } from '@modules/settings'
import { render, screen } from '@testing-library/react'

import { ContactScreen } from './ContactScreen'
import { ThanksScreen } from './ThanksScreen'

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

const CONTACT: PublicSiteSettings = {
  whatsappLabel: '+51 991 400 860',
  whatsappNumber: '51991400860',
  email: 'contacto@navike21.com',
  city: 'Lima, Perú',
  hoursLines: [],
  hours: null,
  social: [],
  seoTitle: 'navike21',
  seoDescription: 'Software.',
  shareImage: null,
  notifyEmail: '',
}

describe('ContactScreen', () => {
  it('shows every way to reach us, the form and what happens next', () => {
    // Arrange
    stubMedia(false)

    // Act
    const { container } = render(
      <ContactScreen
        hero={{ title: 'Conversemos.', text: 'Elige cómo prefieres hablar.' }}
        form={{ title: 'Escríbenos', note: 'Te respondemos pronto.' }}
        next={{
          title: 'Sin compromiso y sin letra chica.',
          items: [{ title: 'Te escribimos', text: 'Para entender mejor.' }],
        }}
        contact={CONTACT}
      >
        <form aria-label="Formulario de prueba" />
      </ContactScreen>,
    )

    // Assert
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Conversemos.',
    )
    expect(screen.getByText('Conversemos')).toHaveClass(
      'text-gradient-luminous',
    )
    expect(container.querySelector('#conversemos')).not.toBeNull()
    expect(
      screen.getByRole('link', { name: /Escríbenos por WhatsApp/ }),
    ).toHaveAttribute('href', 'https://wa.me/51991400860')
    expect(screen.getByText('Lima, Perú')).toBeInTheDocument()
    expect(screen.queryByText('Horario')).toBeNull()
    expect(
      screen.getByRole('form', { name: 'Formulario de prueba' }),
    ).toBeInTheDocument()
    expect(screen.getByText('sin letra chica.')).toHaveClass(
      'text-gradient-deep',
    )
    expect(
      screen.getByRole('heading', { name: 'Te escribimos' }),
    ).toBeInTheDocument()
  })
})

describe('ThanksScreen', () => {
  it('thanks the visitor and offers the way home or to WhatsApp', () => {
    // Arrange
    stubMedia(true)
    document.documentElement.classList.add('intro-pending')

    // Act
    render(
      <ThanksScreen
        title="Gracias, ya tenemos tu mensaje."
        text="Te escribimos en menos de un día hábil."
        whatsappHref="https://wa.me/51991400860"
      />,
    )

    // Assert
    expect(document.documentElement).not.toHaveClass('intro-pending')
    expect(screen.getByText('Gracias,')).toHaveClass('text-gradient-luminous')
    expect(
      screen.getByRole('link', { name: /Volver al inicio/ }),
    ).toHaveAttribute('href', '/')
    expect(
      screen.getByRole('link', { name: 'Escribir por WhatsApp' }),
    ).toHaveAttribute('href', 'https://wa.me/51991400860')
  })
})
