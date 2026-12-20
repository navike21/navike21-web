import { act, renderHook } from '@testing-library/react'

import { useAnchoredPosition } from './useAnchoredPosition'

const anchorAt = (top: number, bottom: number) => {
  const element = document.createElement('button')
  element.getBoundingClientRect = () => new DOMRect(40, top, 280, bottom - top)
  return { current: element }
}

describe('useAnchoredPosition', () => {
  it('places the list under the anchor and follows scrolling', () => {
    // Arrange
    window.innerHeight = 800
    const ref = anchorAt(100, 144)
    const { result } = renderHook(() => useAnchoredPosition(ref, true))

    // Act
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })

    // Assert
    expect(result.current).toMatchObject({
      position: 'fixed',
      top: 150,
      left: 40,
      width: 280,
      transformOrigin: 'top',
    })
  })

  it('flips above the anchor when there is no room below', () => {
    // Arrange
    window.innerHeight = 800
    const ref = anchorAt(700, 744)

    // Act
    const { result } = renderHook(() => useAnchoredPosition(ref, true))

    // Assert
    expect(result.current).toMatchObject({
      bottom: 106,
      transformOrigin: 'bottom',
    })
  })

  it('returns nothing while closed', () => {
    // Arrange
    const ref = anchorAt(100, 144)

    // Act
    const { result } = renderHook(() => useAnchoredPosition(ref, false))

    // Assert
    expect(result.current).toBeUndefined()
  })
})
