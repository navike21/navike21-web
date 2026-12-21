import { trackEvent, trackWhatsappClicks } from './events'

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
    const stop = trackWhatsappClicks()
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
})
