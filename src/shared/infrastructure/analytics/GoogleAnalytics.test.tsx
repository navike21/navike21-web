import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { CONSENT_STORAGE_KEY, resetConsent, saveConsent } from './consent'
import { CookieChoiceButton } from './CookieChoiceButton'
import { GoogleAnalytics } from './GoogleAnalytics'

// happy-dom can't load remote scripts: stand in for next/script.
vi.mock('next/script', () => ({
  default: ({ id, src }: { readonly id?: string; readonly src?: string }) => (
    <span data-testid="gtag-script" data-id={id} data-src={src} />
  ),
}))

const pathname = vi.hoisted(() => ({ current: '/' }))
vi.mock('next/navigation', () => ({
  usePathname: () => pathname.current,
}))

const ID = 'G-ABC123XYZ'

describe('GoogleAnalytics', () => {
  afterEach(() => {
    pathname.current = '/'
    localStorage.clear()
    Reflect.deleteProperty(globalThis, `ga-disable-${ID}`)
  })

  it('renders nothing when consent is not asked', () => {
    // Arrange
    const props = { measurementId: null, askConsent: false }

    // Act
    const { container } = render(<GoogleAnalytics {...props} />)

    // Assert
    expect(container).toBeEmptyDOMElement()
  })

  it('never loads GA before the visitor answers', () => {
    // Arrange
    const props = { measurementId: ID, askConsent: true }

    // Act
    render(<GoogleAnalytics {...props} />)

    // Assert
    expect(screen.queryByTestId('gtag-script')).not.toBeInTheDocument()
  })

  it('shows the cookie notice until the visitor answers', () => {
    // Arrange
    const props = { measurementId: ID, askConsent: true }

    // Act
    render(<GoogleAnalytics {...props} />)

    // Assert
    expect(
      screen.getByRole('region', { name: 'Aviso de cookies' }),
    ).toBeInTheDocument()
  })

  it('saves the answer and hides the notice when the visitor accepts', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<GoogleAnalytics measurementId={ID} askConsent />)

    // Act
    await user.click(screen.getByRole('button', { name: 'Aceptar' }))

    // Assert
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('granted')
    expect(screen.getAllByTestId('gtag-script')).toHaveLength(2)
    expect(
      screen.queryByRole('region', { name: 'Aviso de cookies' }),
    ).not.toBeInTheDocument()
  })

  it('turns GA off and removes its cookies when the visitor rejects', async () => {
    // Arrange
    const user = userEvent.setup()
    document.cookie = '_ga=GA1.1.123; path=/'
    render(<GoogleAnalytics measurementId={ID} askConsent />)

    // Act
    await user.click(screen.getByRole('button', { name: 'Rechazar' }))

    // Assert
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('denied')
    expect(Reflect.get(globalThis, `ga-disable-${ID}`)).toBe(true)
    expect(document.cookie).not.toContain('_ga=')
  })

  it('shows the notice again when the visitor changes their choice', async () => {
    // Arrange
    const user = userEvent.setup()
    act(() => saveConsent('granted'))
    render(
      <>
        <GoogleAnalytics measurementId={ID} askConsent />
        <CookieChoiceButton />
      </>,
    )

    // Act
    await user.click(
      screen.getByRole('button', { name: 'Cambiar mi elección de cookies' }),
    )

    // Assert
    expect(
      screen.getByRole('region', { name: 'Aviso de cookies' }),
    ).toBeInTheDocument()
  })

  it('reads a missing answer as unanswered', () => {
    // Arrange
    act(() => saveConsent('denied'))

    // Act
    act(() => resetConsent())

    // Assert
    expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull()
  })

  it('shows no notice and loads no GA in the content manager', () => {
    // Arrange
    pathname.current = '/admin/iniciar-sesion'
    saveConsent('granted')

    // Act
    const { container } = render(
      <GoogleAnalytics measurementId={ID} askConsent />,
    )

    // Assert
    expect(container).toBeEmptyDOMElement()
  })

  it('turns GA off while the visitor is in the content manager', () => {
    // Arrange
    saveConsent('granted')
    const { rerender } = render(
      <GoogleAnalytics measurementId={ID} askConsent />,
    )

    // Act
    pathname.current = '/admin'
    rerender(<GoogleAnalytics measurementId={ID} askConsent />)

    // Assert
    expect(Reflect.get(globalThis, `ga-disable-${ID}`)).toBe(true)
  })

  it('turns GA back on when the visitor returns to the site', () => {
    // Arrange
    saveConsent('granted')
    pathname.current = '/admin'
    const { rerender } = render(
      <GoogleAnalytics measurementId={ID} askConsent />,
    )

    // Act
    pathname.current = '/'
    rerender(<GoogleAnalytics measurementId={ID} askConsent />)

    // Assert
    expect(Reflect.get(globalThis, `ga-disable-${ID}`)).toBe(false)
  })
})
