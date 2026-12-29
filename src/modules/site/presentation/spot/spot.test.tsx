import { fireEvent, render, screen } from '@testing-library/react'

import { SpotScreen } from './SpotScreen'
import { SpotVideo } from './SpotVideo'

const gtag = vi.fn<(command: string, name: string, params?: object) => void>()

beforeEach(() => {
  vi.stubGlobal('gtag', gtag)
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
  gtag.mockReset()
})

describe('SpotVideo', () => {
  it('waits for play, offers captions and never starts on its own', () => {
    // Arrange
    render(<SpotVideo />)

    // Act
    const video = screen.getByLabelText('Ya estamos en línea')

    // Assert
    expect(video).toHaveAttribute('preload', 'none')
    expect(video).toHaveAttribute(
      'poster',
      '/video/navike21-ya-estamos-en-linea.jpg',
    )
    expect(video).not.toHaveAttribute('autoplay')
    expect(video.querySelector('track')).toHaveAttribute(
      'src',
      '/video/navike21-ya-estamos-en-linea.es.vtt',
    )
  })

  it('tells GA4 when the video starts once and when it ends', () => {
    // Arrange
    render(<SpotVideo />)
    const video = screen.getByLabelText('Ya estamos en línea')

    // Act
    fireEvent.play(video)
    fireEvent.play(video)
    fireEvent.ended(video)

    // Assert
    const params = {
      video_title: 'Ya estamos en línea',
      video_provider: 'navike21',
    }
    expect(gtag.mock.calls).toEqual([
      ['event', 'video_start', params],
      ['event', 'video_complete', params],
    ])
  })
})

describe('SpotScreen', () => {
  it('puts the video first and lists what each scene says', () => {
    // Arrange
    render(
      <SpotScreen closing={<section aria-label="Conversemos de prueba" />} />,
    )

    // Act
    const title = screen.getByRole('heading', { level: 1 })

    // Assert
    expect(title).toHaveTextContent('Ya estamos en línea')
    expect(
      screen.getByText('Que tu equipo trabaje ordenado.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Conversemos de prueba' }),
    ).toBeInTheDocument()
  })
})
