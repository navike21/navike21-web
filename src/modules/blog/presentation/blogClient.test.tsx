import { act, fireEvent, render, screen } from '@testing-library/react'

import { PostToc } from './PostToc'
import { ShareButton } from './ShareButton'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('ShareButton', () => {
  it('opens the phone menu with the entry title and its full address', async () => {
    // Arrange
    const share = vi.fn<(data: ShareData) => Promise<void>>(async () => {})
    vi.stubGlobal('navigator', { share })
    render(<ShareButton title="Mide tu web" path="/blog/mide" />)

    // Act
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Compartir' }))
    })

    // Assert
    expect(share).toHaveBeenCalledWith({
      title: 'Mide tu web',
      url: `${globalThis.location.origin}/blog/mide`,
    })
  })

  it('copies the address where there is no share menu, and says so for a moment', async () => {
    // Arrange
    vi.useFakeTimers()
    const writeText = vi.fn<(text: string) => Promise<void>>(async () => {})
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    render(<ShareButton title="Mide tu web" path="/blog/mide" />)

    // Act
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Compartir' }))
    })

    // Assert
    expect(writeText).toHaveBeenCalledWith(
      `${globalThis.location.origin}/blog/mide`,
    )
    expect(screen.getByText('Enlace copiado')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.getByText('Compartir')).toBeInTheDocument()
  })
})

/** The observer PostToc builds, kept so a test can report what it sees. */
class FakeObserver implements IntersectionObserver {
  static last: FakeObserver | undefined
  readonly root = null
  readonly rootMargin = ''
  readonly scrollMargin = ''
  readonly thresholds = []
  readonly observed: Element[] = []

  constructor(private readonly callback: IntersectionObserverCallback) {
    FakeObserver.last = this
  }

  observe(target: Element) {
    this.observed.push(target)
  }

  report(targets: readonly Element[]) {
    this.callback(
      targets.map((target) => ({
        target,
        isIntersecting: true,
        intersectionRatio: 1,
        boundingClientRect: new DOMRect(),
        intersectionRect: new DOMRect(),
        rootBounds: null,
        time: 0,
      })),
      this,
    )
  }

  disconnect() {
    this.observed.length = 0
  }

  takeRecords() {
    return []
  }

  unobserve() {}
}

describe('PostToc', () => {
  it('marks the part that reaches the top of the page', () => {
    // Arrange
    vi.stubGlobal('IntersectionObserver', FakeObserver)
    render(
      <>
        <section id="uno" />
        <section id="dos" />
        <PostToc
          entries={[
            { id: 'uno', heading: 'Uno' },
            { id: 'dos', heading: 'Dos' },
            { id: 'falta', heading: 'Falta' },
          ]}
        />
      </>,
    )
    const observer = FakeObserver.last!

    // Act
    act(() => {
      observer.report([document.getElementById('dos')!])
      observer.report([])
    })

    // Assert
    expect(observer.observed).toHaveLength(2)
    expect(screen.getByRole('link', { name: /Dos/ })).toHaveAttribute(
      'aria-current',
      'location',
    )
    expect(screen.getByRole('link', { name: /Uno/ })).not.toHaveAttribute(
      'aria-current',
    )
  })
})
