import { gsap } from '@shared/ui'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { NextCaseLink } from './NextCaseLink'

const renderLink = () =>
  render(
    <NextCaseLink href="/proyectos/rk-power" title="RK Power">
      <span />
    </NextCaseLink>,
  )

/* gsap.matchMedia listens for changes, so the stub needs the listener API. */
const stubMedia = (matches: boolean) => {
  vi.stubGlobal('matchMedia', () => ({
    matches,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
}

const shaftOf = (link: HTMLElement) =>
  link.querySelector<SVGPathElement>('[data-next="shaft"]')

describe('NextCaseLink', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps the arrow drawn where hover or motion is not available', () => {
    // Arrange
    stubMedia(false)

    // Act
    renderLink()
    const link = screen.getByRole('link', { name: /Siguiente caso RK Power/ })

    // Assert
    expect(link).toHaveAttribute('href', '/proyectos/rk-power')
    expect(shaftOf(link)?.style.strokeDashoffset).toBe('')
  })

  it('draws the arrow on hover and plays it back on leaving', () => {
    // Arrange
    stubMedia(true)
    renderLink()
    const link = screen.getByRole('link', { name: /Siguiente caso/ })
    const hiddenAtRest = shaftOf(link)?.style.strokeDashoffset
    const timeline = gsap.globalTimeline.getChildren(false, false, true).at(-1)

    // Act
    fireEvent.pointerEnter(link)
    const playingIn = timeline?.paused() === false && !timeline.reversed()
    fireEvent.pointerLeave(link)

    // Assert
    expect(hiddenAtRest).toBe('100')
    expect(playingIn).toBe(true)
    expect(timeline?.reversed()).toBe(true)
  })
})
