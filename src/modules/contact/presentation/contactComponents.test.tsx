import type { FormState } from '@shared/ui'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { ContactForm } from './ContactForm'
import { InboxSearch } from './InboxSearch'
import { MessageStatusSelect } from './MessageStatusSelect'

const mocks = vi.hoisted(() => ({
  pathname: vi.fn<() => string>(() => '/proyectos'),
  replace: vi.fn<(href: string) => void>(),
  push: vi.fn<(href: string) => void>(),
  send: vi.fn<(state: FormState, formData: FormData) => Promise<FormState>>(),
  setStatus: vi.fn<(formData: FormData) => Promise<void>>(
    async () => undefined,
  ),
}))

vi.mock('next/navigation', () => ({
  usePathname: () => mocks.pathname(),
  useRouter: () => ({ replace: mocks.replace, push: mocks.push }),
}))
vi.mock('./contactActions', () => ({
  sendContactMessageAction: mocks.send,
  setMessageStatusAction: mocks.setStatus,
}))

const WHATSAPP = 'https://wa.me/51991400860'

afterEach(() => {
  mocks.pathname.mockReturnValue('/proyectos')
})

describe('contact form', () => {
  it('sends the page and the start time, with no need picked by default', async () => {
    // Arrange
    mocks.send.mockResolvedValue({
      status: 'success',
      message: '¡Gracias, Ana! Recibimos tu mensaje y te respondemos pronto.',
    })
    render(
      <ContactForm
        whatsappHref={WHATSAPP}
        privacyHref="/politica-de-privacidad"
      />,
    )

    // Act
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Enviar mensaje/ }))
    })

    // Assert
    const formData = mocks.send.mock.calls[0]?.[1]
    expect(formData?.get('page')).toBe('/proyectos')
    expect(Number(formData?.get('startedAt'))).toBeGreaterThan(0)
    expect(formData?.getAll('service')).toEqual([])
    expect(screen.getByRole('status')).toHaveTextContent('¡Gracias, Ana!')
    expect(mocks.push).toHaveBeenCalledWith('/gracias')
  })

  it('picks the answer of the service page and keeps "Aún no lo sé" alone', () => {
    // Arrange
    mocks.pathname.mockReturnValue('/servicios/marketing-digital-y-seo')
    render(
      <ContactForm
        whatsappHref={WHATSAPP}
        privacyHref="/politica-de-privacidad"
        servicePages={[
          { key: 'web', href: '/servicios/web-y-ecommerce' },
          { key: 'marketing', href: '/servicios/marketing-digital-y-seo' },
        ]}
      />,
    )
    const marketing = screen.getByRole('checkbox', { name: 'Marketing y SEO' })
    const web = screen.getByRole('checkbox', { name: 'Web o tienda' })
    const unsure = screen.getByRole('checkbox', { name: 'Aún no lo sé' })

    // Act
    fireEvent.click(web)

    // Assert
    expect(marketing).toBeChecked()
    expect(web).toBeChecked()

    // Act
    fireEvent.click(unsure)

    // Assert
    expect(marketing).not.toBeChecked()
    expect(web).not.toBeChecked()
    expect(unsure).toBeChecked()

    // Act
    fireEvent.click(web)

    // Assert
    expect(unsure).not.toBeChecked()
    expect(web).toBeChecked()
  })

  it('saves the draft and reloads when the site changed while open', async () => {
    // Arrange
    sessionStorage.clear()
    const reload = vi
      .spyOn(globalThis.location, 'reload')
      .mockImplementation(() => undefined)
    mocks.send.mockRejectedValueOnce(new Error('Server Action not found'))
    render(
      <ContactForm
        whatsappHref={WHATSAPP}
        privacyHref="/politica-de-privacidad"
      />,
    )
    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: { value: 'Ana' },
    })

    // Act
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Enviar mensaje/ }))
    })

    // Assert
    expect(reload).toHaveBeenCalledTimes(1)
    expect(sessionStorage.getItem('navike21:conversemos:borrador')).toContain(
      'Ana',
    )
    reload.mockRestore()
  })

  it('fills itself back in after that reload', () => {
    // Arrange
    sessionStorage.clear()
    sessionStorage.setItem(
      'navike21:conversemos:borrador',
      JSON.stringify({
        name: 'Ana',
        contact: 'ana@correo.pe',
        service: 'software,marketing',
        body: 'Quiero una app',
      }),
    )

    // Act
    render(
      <ContactForm
        whatsappHref={WHATSAPP}
        privacyHref="/politica-de-privacidad"
      />,
    )

    // Assert
    expect(screen.getByLabelText('Nombre')).toHaveValue('Ana')
    expect(screen.getByLabelText('Cuéntanos de tu proyecto')).toHaveValue(
      'Quiero una app',
    )
    expect(
      screen.getByRole('checkbox', { name: 'Software o app' }),
    ).toBeChecked()
    expect(
      screen.getByRole('checkbox', { name: 'Marketing y SEO' }),
    ).toBeChecked()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Tu mensaje sigue aquí',
    )
  })

  it('shows an error when sending fails again right after the reload', async () => {
    // Arrange
    sessionStorage.clear()
    sessionStorage.setItem('navike21:conversemos:recargado', String(Date.now()))
    mocks.send.mockRejectedValueOnce(new Error('down'))
    render(
      <ContactForm
        whatsappHref={WHATSAPP}
        privacyHref="/politica-de-privacidad"
      />,
    )

    // Act
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Enviar mensaje/ }))
    })

    // Assert
    expect(screen.getByRole('alert')).toHaveTextContent(
      'No pudimos enviar tu mensaje',
    )
  })

  it('opens the privacy policy in a new tab from the consent checkbox', () => {
    // Arrange
    const privacyHref = '/politica-de-privacidad'

    // Act
    render(<ContactForm whatsappHref={WHATSAPP} privacyHref={privacyHref} />)

    // Assert
    const link = screen.getByRole('link', { name: 'política de privacidad' })
    expect(link).toHaveAttribute('href', privacyHref)
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('shows the errors next to each field', async () => {
    // Arrange
    mocks.send.mockResolvedValue({
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: {
        name: 'Escribe tu nombre.',
        service: 'Elige qué necesitas.',
        privacy: 'Acepta la política de privacidad para enviar.',
      },
    })
    render(
      <ContactForm
        whatsappHref={WHATSAPP}
        privacyHref="/politica-de-privacidad"
      />,
    )

    // Act
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Enviar mensaje/ }))
    })

    // Assert
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Revisa los campos marcados.',
    )
    expect(screen.getByLabelText('Nombre')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(screen.getByText('Elige qué necesitas.')).toBeInTheDocument()
    expect(
      screen.getByText('Acepta la política de privacidad para enviar.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Prefieres WhatsApp/ }),
    ).toHaveAttribute('href', WHATSAPP)
  })
})

describe('inbox controls', () => {
  it('searches after a short pause and keeps the filter', () => {
    // Arrange
    vi.useFakeTimers()
    render(
      <InboxSearch view={{ filter: 'new', search: '', selectedId: 'x' }} />,
    )

    // Act
    fireEvent.change(screen.getByLabelText('Buscar mensajes'), {
      target: { value: ' café ' },
    })
    act(() => {
      vi.advanceTimersByTime(300)
    })
    vi.useRealTimers()

    // Assert
    expect(mocks.replace).toHaveBeenCalledWith(
      '/admin/mensajes?estado=nuevos&q=caf%C3%A9',
    )
  })

  it('saves the status picked in the list', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<MessageStatusSelect id="message-1" status="read" />)

    // Act
    await user.click(
      screen.getByRole('combobox', { name: 'Estado del mensaje' }),
    )
    await user.click(screen.getByRole('option', { name: 'Respondido' }))

    // Assert
    const formData = mocks.setStatus.mock.calls[0]?.[0]
    expect(formData?.get('id')).toBe('message-1')
    expect(formData?.get('status')).toBe('replied')
  })
})
