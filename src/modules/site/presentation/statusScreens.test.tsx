import { act, render, screen } from '@testing-library/react'

import { ComingSoonScreen } from './ComingSoonScreen'
import { Countdown } from './Countdown'
import { ErrorCodeScreen } from './ErrorCodeScreen'
import { MaintenanceScreen } from './MaintenanceScreen'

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
vi.mock('next/image', () => ({
  getImageProps: ({
    src,
    alt,
    width,
    height,
  }: {
    src: string
    alt: string
    width: number
    height: number
  }) => ({ props: { src, alt, width, height, srcSet: `${src} 1x` } }),
}))

const START = Date.parse('2027-01-01T05:00:00Z')

describe('countdown', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts from the server time and ticks every second', () => {
    // Arrange
    vi.useFakeTimers({ now: START })
    render(<Countdown target="2027-01-02T07:03:04Z" startedAt={START} />)
    const timer = screen.getByRole('timer')
    expect(timer).toHaveTextContent('03MinMinutos:04SegSegundos')

    // Act
    act(() => {
      vi.advanceTimersByTime(1000)
    })

    // Assert
    expect(timer).toHaveTextContent('03MinMinutos:03SegSegundos')
  })
})

describe('coming soon screen', () => {
  it('shows the launch date, the countdown and the waitlist slot', async () => {
    // Arrange
    const form = <p>Formulario</p>

    // Act
    render(await ComingSoonScreen({ children: form }))

    // Assert
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Estamos construyendo la nueva navike21.',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText(/viernes 1 de enero de 2027/)).toBeInTheDocument()
    expect(screen.getByRole('timer')).toBeInTheDocument()
    expect(screen.getByText('Formulario')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Conversemos' })).toHaveAttribute(
      'href',
      'https://wa.me/51991400860',
    )
    expect(screen.getByText(/© 2027 NAVIKE21 E.I.R.L./)).toBeInTheDocument()
  })
})

describe('maintenance screen', () => {
  const now = new Date('2026-12-20T00:00:00Z')

  it('shows today’s return time in Lima', async () => {
    // Arrange
    const until = new Date('2026-12-20T02:30:00Z')

    // Act
    render(await MaintenanceScreen({ until, now }))

    // Assert
    expect(screen.getByText(/Regreso estimado/)).toHaveTextContent(
      'Regreso estimado: hoy, 9:30 p. m. (hora de Lima)',
    )
    expect(screen.getByRole('link', { name: /Escríbenos/ })).toHaveAttribute(
      'href',
      'https://wa.me/51991400860',
    )
  })

  it('names the day when the return is not today', async () => {
    // Arrange
    const until = new Date('2026-12-21T15:00:00Z')

    // Act
    render(await MaintenanceScreen({ until, now }))

    // Assert
    expect(screen.getByText(/Regreso estimado/)).toHaveTextContent(
      '21 de diciembre, 10:00 a. m.',
    )
  })

  it.each([null, new Date('2026-12-19T23:00:00Z')])(
    'hides the return time when it is %j',
    async (until) => {
      // Arrange
      const props = { until, now }

      // Act
      render(await MaintenanceScreen(props))

      // Assert
      expect(screen.queryByText(/Regreso estimado/)).not.toBeInTheDocument()
    },
  )
})

describe('error code screen', () => {
  it('names the error for screen readers and shows the footnote', () => {
    // Arrange
    const actions = <button type="button">Volver al inicio</button>

    // Act
    render(
      <ErrorCodeScreen
        code="500"
        title="Algo salió mal de nuestro lado."
        description="No es tu culpa."
        actions={actions}
        footnote="Código del error · 8F3C2A1D"
      />,
    )

    // Assert
    expect(
      screen.getByRole('heading', {
        name: 'Error 500: Algo salió mal de nuestro lado.',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Código del error · 8F3C2A1D')).toBeInTheDocument()
  })
})
