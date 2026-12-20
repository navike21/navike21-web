import { act, render, screen } from '@testing-library/react'

import { ComingSoonMotion, INTRO_PENDING_SCRIPT } from './ComingSoonMotion'
import { Countdown } from './Countdown'
import { RollingNumber } from './RollingNumber'

const START = Date.parse('2027-01-01T05:00:00Z')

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
  vi.useRealTimers()
  document.documentElement.classList.remove('intro-pending')
})

describe('rolling number', () => {
  it('swaps the digit at once when it does not roll', () => {
    // Arrange
    const { container, rerender } = render(
      <RollingNumber value="07" roll={false} />,
    )

    // Act
    rerender(<RollingNumber value="06" roll={false} />)

    // Assert
    expect(container).toHaveTextContent(/^06$/)
  })

  it('keeps the old digit hidden from screen readers while it rolls out', () => {
    // Arrange
    const { container, rerender } = render(<RollingNumber value="07" roll />)

    // Act
    rerender(<RollingNumber value="06" roll />)

    // Assert
    const leaving = container.querySelector('[data-roll="out"]')
    expect(leaving).toHaveTextContent('7')
    expect(leaving).toHaveAttribute('aria-hidden', 'true')
    const shown = [...container.querySelectorAll('[data-roll="in"]')]
    expect(shown.map((digit) => digit.textContent).join('')).toBe('06')
  })
})

describe('animated countdown', () => {
  it('shows the real values when the person asked for less motion', () => {
    // Arrange
    stubMedia(false)
    vi.useFakeTimers({ now: START })

    // Act
    render(
      <Countdown target="2027-01-02T07:03:04Z" startedAt={START} animated />,
    )

    // Assert
    expect(screen.getByRole('timer')).toHaveTextContent(
      '01DíasDías:02HorasHoras:03MinMinutos:04SegSegundos',
    )
  })

  it('counts up from zero when motion is allowed', () => {
    // Arrange
    stubMedia(true)
    vi.useFakeTimers({ now: START })

    // Act
    render(
      <Countdown
        target="2027-01-02T07:03:04Z"
        startedAt={START}
        animated
        introDelay={5}
      />,
    )

    // Assert
    expect(screen.getByRole('timer')).toHaveTextContent(
      '00DíasDías:00HorasHoras:00MinMinutos:00SegSegundos',
    )
  })

  it('keeps ticking after the count up', () => {
    // Arrange
    stubMedia(false)
    vi.useFakeTimers({ now: START })
    render(
      <Countdown target="2027-01-02T07:03:04Z" startedAt={START} animated />,
    )

    // Act
    act(() => {
      vi.advanceTimersByTime(61_000)
    })

    // Assert
    expect(screen.getByRole('timer')).toHaveTextContent(
      '02MinMinutos:03SegSegundos',
    )
  })
})

describe('coming soon motion', () => {
  it('lets the page show once the entrance is set up', () => {
    // Arrange
    stubMedia(true)
    document.documentElement.classList.add('intro-pending')

    // Act
    render(
      <ComingSoonMotion>
        <p data-intro="lead">Hola</p>
      </ComingSoonMotion>,
    )

    // Assert
    expect(document.documentElement).not.toHaveClass('intro-pending')
    expect(screen.getByText('Hola')).toBeInTheDocument()
  })

  it('hides the page before the first paint only when motion is allowed', () => {
    // Arrange
    const query = '(prefers-reduced-motion: no-preference)'

    // Act
    const script = INTRO_PENDING_SCRIPT

    // Assert
    expect(script).toContain(`matchMedia('${query}').matches&&`)
    expect(script).toContain("classList.add('intro-pending')")
  })
})
