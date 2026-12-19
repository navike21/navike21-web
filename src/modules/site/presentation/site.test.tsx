import { act, fireEvent, render, screen } from '@testing-library/react'

import { ContactSection } from './ContactSection'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

vi.mock('next/server', () => ({ connection: async () => undefined }))

describe('public site shell', () => {
  it('links the existing pages and the contact section from the header', () => {
    // Arrange
    render(<SiteHeader />)

    // Act
    const nav = screen.getByRole('navigation', { name: 'Principal' })

    // Assert
    expect(
      screen.getByRole('link', { name: 'navike21, ir al inicio' }),
    ).toHaveAttribute('href', '/')
    expect(nav.querySelector('a[href="/proyectos"]')).toHaveTextContent(
      'Proyectos',
    )
    expect(nav.querySelector('a[href="#conversemos"]')).toHaveTextContent(
      'Conversemos',
    )
  })

  it('opens and closes the phone menu', () => {
    // Arrange
    render(<SiteHeader />)
    const dialog = document.querySelector('dialog')

    // Act
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const openedOverflow = document.body.style.overflow
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    })

    // Assert
    expect(openedOverflow).toBe('hidden')
    expect(dialog?.open).toBe(false)
    expect(document.body.style.overflow).toBe('')
    expect(screen.getByRole('button', { name: 'Abrir menú' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  it('offers WhatsApp and email in the contact section', () => {
    // Arrange
    render(<ContactSection />)

    // Act
    const whatsapp = screen.getByRole('link', { name: /Escribir por WhatsApp/ })

    // Assert
    expect(whatsapp).toHaveAttribute('href', 'https://wa.me/51991400860')
    expect(
      screen.getByRole('link', { name: 'contacto@navike21.com' }),
    ).toHaveAttribute('href', 'mailto:contacto@navike21.com')
    expect(document.getElementById('conversemos')).not.toBeNull()
  })

  it('shows the current year in Lima in the footer', async () => {
    // Arrange
    vi.useFakeTimers({
      now: new Date('2027-01-01T03:00:00Z'),
      toFake: ['Date'],
    })

    // Act
    render(await SiteFooter())
    vi.useRealTimers()

    // Assert
    expect(screen.getByText(/© 2026 navike21 E.I.R.L./)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Proyectos' })).toHaveAttribute(
      'href',
      '/proyectos',
    )
  })
})
