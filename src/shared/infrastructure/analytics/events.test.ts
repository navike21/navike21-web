import { socialNetworkOf, trackEvent, trackLinkClicks } from './events'

type GtagMock = (command: string, name: string, params?: object) => void

const sendSignUp = () => trackEvent('sign_up', { method: 'waitlist' })

describe('analytics events', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'gtag')
    document.body.innerHTML = ''
  })

  it('does nothing while gtag is not loaded', () => {
    // Arrange
    Reflect.deleteProperty(globalThis, 'gtag')

    // Act / Assert
    expect(sendSignUp).not.toThrow()
  })

  it('sends the event through gtag once it is loaded', () => {
    // Arrange
    const gtag = vi.fn<GtagMock>()
    Reflect.set(globalThis, 'gtag', gtag)

    // Act
    trackEvent('generate_lead', { form: 'conversemos' })

    // Assert
    expect(gtag).toHaveBeenCalledWith('event', 'generate_lead', {
      form: 'conversemos',
    })
  })

  it('counts clicks on WhatsApp links only', () => {
    // Arrange
    const gtag = vi.fn<GtagMock>()
    Reflect.set(globalThis, 'gtag', gtag)
    document.body.innerHTML =
      '<a href="https://wa.me/51991400860"><span>WhatsApp</span></a><a href="/proyectos">Proyectos</a>'
    const stop = trackLinkClicks()
    const [whatsapp, projects] = document.querySelectorAll('a')
    for (const link of document.querySelectorAll('a')) {
      link.addEventListener('click', (event) => event.preventDefault())
    }

    // Act
    whatsapp?.querySelector('span')?.click()
    projects?.click()
    stop()

    // Assert
    expect(gtag).toHaveBeenCalledTimes(1)
    expect(gtag).toHaveBeenCalledWith(
      'event',
      'whatsapp_click',
      expect.objectContaining({ page_path: expect.any(String) }),
    )
  })

  it('counts clicks on the email and on each social network', () => {
    // Arrange
    const gtag = vi.fn<GtagMock>()
    Reflect.set(globalThis, 'gtag', gtag)
    document.body.innerHTML =
      '<a href="mailto:contacto@navike21.com">Correo</a>' +
      '<a href="https://www.instagram.com/navike21">Instagram</a>' +
      '<a href="https://www.youtube.com/@navike21">YouTube</a>' +
      '<a href="https://example.com">Otro</a>'
    const stop = trackLinkClicks()
    for (const link of document.querySelectorAll('a')) {
      link.addEventListener('click', (event) => event.preventDefault())
    }

    // Act
    for (const link of document.querySelectorAll('a')) link.click()
    stop()

    // Assert
    expect(gtag).toHaveBeenCalledTimes(3)
    expect(gtag).toHaveBeenCalledWith(
      'event',
      'email_click',
      expect.objectContaining({ page_path: expect.any(String) }),
    )
    expect(gtag).toHaveBeenCalledWith(
      'event',
      'social_click',
      expect.objectContaining({ network: 'instagram' }),
    )
    expect(gtag).toHaveBeenCalledWith(
      'event',
      'social_click',
      expect.objectContaining({ network: 'youtube' }),
    )
  })

  it('names the network of a host, subdomains included', () => {
    // Act / Assert
    expect(socialNetworkOf('m.facebook.com')).toBe('facebook')
    expect(socialNetworkOf('youtu.be')).toBe('youtube')
    expect(socialNetworkOf('x.com')).toBe('x')
    expect(socialNetworkOf('notfacebook.com')).toBeNull()
  })

  it('stops counting once it is stopped', () => {
    // Arrange
    const gtag = vi.fn<GtagMock>()
    Reflect.set(globalThis, 'gtag', gtag)
    document.body.innerHTML =
      '<a href="mailto:contacto@navike21.com">Correo</a>'
    const link = document.querySelector('a')
    link?.addEventListener('click', (event) => event.preventDefault())
    trackLinkClicks()()

    // Act
    link?.click()

    // Assert
    expect(gtag).not.toHaveBeenCalled()
  })
})
