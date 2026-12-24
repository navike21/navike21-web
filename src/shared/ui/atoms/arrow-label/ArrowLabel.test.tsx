import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { gsap } from '../../lib'
import { ARROW_SECONDS, ArrowLabel } from './ArrowLabel'

const renderButton = (disabled = false) =>
  render(
    <button type="button" disabled={disabled} className="justify-center">
      <ArrowLabel>Conversemos</ArrowLabel>
    </button>,
  )

/* gsap.matchMedia listens for changes, so the stub needs the listener API. */
const stubMedia = (matches: boolean) => {
  vi.stubGlobal('matchMedia', () => ({
    matches,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
}

const shaftOf = (element: HTMLElement) =>
  element.querySelector<SVGPathElement>('[data-arrow="shaft"]')

const lastTimeline = () =>
  gsap.globalTimeline.getChildren(false, false, true).at(-1)

describe('ArrowLabel', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps the arrow drawn where hover or motion is not available', () => {
    // Arrange
    stubMedia(false)

    // Act
    renderButton()
    const button = screen.getByRole('button', { name: 'Conversemos' })

    // Assert
    expect(shaftOf(button)?.style.strokeDashoffset).toBe('')
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('draws the arrow on hover and plays it back on leaving', () => {
    // Arrange
    stubMedia(true)
    renderButton()
    const button = screen.getByRole('button', { name: 'Conversemos' })
    const hiddenAtRest = shaftOf(button)?.style.strokeDashoffset
    const timeline = lastTimeline()

    // Act
    fireEvent.pointerEnter(button)
    const playingIn = timeline?.paused() === false && !timeline.reversed()
    fireEvent.pointerLeave(button)

    // Assert
    expect(hiddenAtRest).toBe('100')
    expect(playingIn).toBe(true)
    expect(timeline?.reversed()).toBe(true)
  })

  it('leaves the arrow at rest while its button is disabled', () => {
    // Arrange
    stubMedia(true)
    renderButton(true)
    const button = screen.getByRole('button', { name: 'Conversemos' })
    const timeline = lastTimeline()

    // Act
    fireEvent.pointerEnter(button)

    // Assert
    expect(timeline?.paused()).toBe(true)
  })

  it('moves the text and draws the whole arrow in half a second', () => {
    // Arrange
    stubMedia(true)

    // Act
    renderButton()
    const timeline = lastTimeline()

    // Assert
    expect(ARROW_SECONDS).toBe(0.5)
    expect(timeline?.duration()).toBeCloseTo(ARROW_SECONDS)
  })
})
