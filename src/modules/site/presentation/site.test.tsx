import { gsap } from '@shared/ui'
import { act, fireEvent, render, screen } from '@testing-library/react'

import {
  PRIVACY_POLICY_SECTIONS,
  PRIVACY_POLICY_UPDATED_ON,
} from '../domain/privacyPolicy'
import { ContactSection } from './ContactSection'
import { PrivacyPolicyScreen } from './PrivacyPolicyScreen'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

vi.mock('next/server', () => ({ connection: async () => undefined }))
vi.mock('@modules/settings', () => ({
  loadPublicSiteSettings: async () => ({
    whatsappLabel: '+51 991 400 860',
    whatsappNumber: '51991400860',
    email: 'contacto@navike21.com',
    city: 'Lima, Perú',
    hoursLines: ['Lunes a viernes, 9:00 a 18:00'],
    hours: null,
    social: [
      {
        network: 'instagram',
        label: 'Instagram',
        href: 'https://www.instagram.com/navike21',
      },
    ],
    seoTitle: 'navike21',
    seoDescription: 'Software.',
    shareImage: null,
    notifyEmail: '',
  }),
}))

/* Jumps every running GSAP animation to its end. */
const finishAnimations = () =>
  act(() => {
    for (const tween of gsap.globalTimeline.getChildren()) {
      tween.progress(1)
    }
  })

describe('public site shell', () => {
  it('links the existing pages and the contact section from the header', async () => {
    // Arrange
    render(await SiteHeader())

    // Act
    const nav = screen.getByRole('navigation', { name: 'Principal' })

    // Assert
    expect(
      screen.getByRole('link', { name: 'navike21, ir al inicio' }),
    ).toHaveAttribute('href', '/')
    expect(nav.querySelector('a[href="/proyectos"]')).toHaveTextContent(
      'Proyectos',
    )
    expect(nav.querySelector('a[href="/blog"]')).toHaveTextContent('Blog')
    expect(nav.querySelector('a[href="#conversemos"]')).toHaveTextContent(
      'Conversemos',
    )
  })

  it('opens and closes the phone menu', async () => {
    // Arrange
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
    render(await SiteHeader())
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
    vi.unstubAllGlobals()
  })

  it('plays the phone menu in and out, also when Escape closes it', async () => {
    // Arrange
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
    render(await SiteHeader())
    const dialog = document.querySelector('dialog')

    // Act
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
    finishAnimations()
    const openedAfterEntrance = dialog?.open
    const topLine = dialog?.querySelector('[data-burger-line="top"]')
    const topLineInX = Number(topLine?.getAttribute('y2'))
    act(() => {
      dialog?.dispatchEvent(new Event('cancel', { cancelable: true }))
    })
    const openWhileLeaving = dialog?.open
    finishAnimations()
    finishAnimations()

    // Assert
    expect(openedAfterEntrance).toBe(true)
    expect(topLineInX).toBeCloseTo(17.66, 1)
    expect(topLine?.getAttribute('y2')).toBe('7')
    expect(openWhileLeaving).toBe(true)
    expect(dialog?.open).toBe(false)
    expect(document.body.style.overflow).toBe('')
    vi.unstubAllGlobals()
  })

  it('lists Nosotros first in the phone menu', async () => {
    // Arrange
    render(await SiteHeader())

    // Act
    const menu = screen.getByRole('navigation', { name: 'Menú', hidden: true })

    // Assert
    expect(menu.querySelector('a')).toHaveAttribute('href', '/nosotros')
  })

  it('links each service of the footer to its page', async () => {
    // Arrange
    const services = [
      { name: 'Web y e-commerce', href: '/servicios/web' as const },
    ]

    // Act
    render(await SiteFooter({ services }))

    // Assert
    expect(
      screen.getByRole('link', { name: 'Web y e-commerce' }),
    ).toHaveAttribute('href', '/servicios/web')
  })

  it('shows the contact details next to the form it is given', async () => {
    // Arrange
    render(
      await ContactSection({
        texts: {
          eyebrow: 'Antes de irte',
          title: { before: '¿', word: 'Hablamos', after: '?' },
          text: 'Cuéntanos qué necesitas.',
          formTitle: 'Escríbenos',
          formNote: 'Respondemos en el día.',
        },
        children: <form aria-label="Formulario de contacto" />,
      }),
    )

    // Act
    const whatsapp = screen.getByRole('link', { name: '+51 991 400 860' })

    // Assert
    expect(whatsapp).toHaveAttribute('href', 'https://wa.me/51991400860')
    expect(
      screen.getByRole('link', { name: 'contacto@navike21.com' }),
    ).toHaveAttribute('href', 'mailto:contacto@navike21.com')
    expect(
      screen.getByRole('form', { name: 'Formulario de contacto' }),
    ).toBeInTheDocument()
    expect(document.getElementById('conversemos')).not.toBeNull()
    expect(document.getElementById('contact-title')).toHaveTextContent(
      '¿Hablamos?',
    )
    expect(screen.getByText('Antes de irte')).toBeInTheDocument()
    expect(screen.getByText('Respondemos en el día.')).toBeInTheDocument()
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
    expect(
      screen.getByRole('link', { name: 'Política de privacidad' }),
    ).toHaveAttribute('href', '/politica-de-privacidad')
    expect(screen.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/navike21',
    )
  })

  it('shows the privacy policy under Peruvian law with every section', () => {
    // Arrange
    const sectionCount = PRIVACY_POLICY_SECTIONS.length

    // Act
    render(<PrivacyPolicyScreen />)

    // Assert
    expect(
      screen.getByRole('heading', { level: 1, name: /Política de privacidad/ }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(
      sectionCount,
    )
    expect(
      screen.getByText(/RUC 20608133209, con domicilio en Jr. Pomabamba 361/),
    ).toBeInTheDocument()
    expect(screen.getByText(/Ley N.° 29733/)).toBeInTheDocument()
    expect(
      screen.getByText(`Actualizada el ${PRIVACY_POLICY_UPDATED_ON}`),
    ).toBeInTheDocument()
  })
})
