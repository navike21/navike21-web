import { render } from '@testing-library/react'

import { shouldScrollToTop } from './navigationScroll'
import { ScrollToTop } from './ScrollToTop'

let pathname = '/'
vi.mock('next/navigation', () => ({ usePathname: () => pathname }))

describe('shouldScrollToTop', () => {
  it.each([
    [null, '/', false, '', false],
    ['/', '/servicios', false, '', true],
    ['/servicios', '/servicios', false, '', false],
    ['/', '/proyectos', true, '', false],
    ['/', '/contacto', false, '#formulario', false],
  ] as const)(
    'from %s to %s (history %s, hash %s) scrolls: %s',
    (previous, next, fromHistory, hash, expected) => {
      // Arrange
      const navigation = { previous, next, fromHistory, hash }

      // Act
      const scroll = shouldScrollToTop(navigation)

      // Assert
      expect(scroll).toBe(expected)
    },
  )
})

describe('ScrollToTop', () => {
  it('opens a page reached by a link at its top', () => {
    // Arrange
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    pathname = '/'
    const { rerender } = render(<ScrollToTop />)

    // Act
    pathname = '/servicios'
    rerender(<ScrollToTop />)

    // Assert
    expect(scrollTo).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
    scrollTo.mockRestore()
  })

  it('keeps the place on Back and Forward', () => {
    // Arrange
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    pathname = '/servicios'
    const { rerender } = render(<ScrollToTop />)

    // Act
    window.dispatchEvent(new PopStateEvent('popstate'))
    pathname = '/'
    rerender(<ScrollToTop />)

    // Assert
    expect(scrollTo).not.toHaveBeenCalled()
    scrollTo.mockRestore()
  })
})
