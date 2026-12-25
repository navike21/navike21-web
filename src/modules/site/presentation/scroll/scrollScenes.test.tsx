import { ScrollTrigger } from '@shared/ui'
import { render, screen } from '@testing-library/react'

import { ScrollScenes } from './ScrollScenes'

/** Answers every media query as allowed or not. */
const stubMedia = (matches: boolean): void => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
}

const page = (
  <ScrollScenes>
    <section>
      <div data-hero-text="">Proyectos reales</div>
    </section>
    <p data-reveal="">Texto que sube</p>
    <figure data-reveal="image" aria-label="Foto que se abre" />
    <ul data-reveal-items="">
      <li>Uno</li>
      <li>Dos</li>
      <li>Tres</li>
    </ul>
    <div data-reveal-items="image">
      <figure aria-label="Galería 1" />
    </div>
  </ScrollScenes>
)

afterEach(() => {
  vi.unstubAllGlobals()
  for (const trigger of ScrollTrigger.getAll()) trigger.kill()
})

describe('scroll scenes', () => {
  it('ties every marked text, photo and list item to the scroll', () => {
    // Arrange
    stubMedia(true)

    // Act
    const { unmount } = render(page)

    // Assert: hero, text, photo, three items and one gallery photo.
    expect(ScrollTrigger.getAll()).toHaveLength(7)
    expect(screen.getByText('Texto que sube').style.opacity).not.toBe('')
    expect(
      screen.getByRole('figure', { name: 'Foto que se abre' }).style.clipPath,
    ).toContain('round 24px')
    expect(
      screen.getByRole('figure', { name: 'Galería 1' }).style.clipPath,
    ).toContain('round 24px')
    unmount()
    expect(ScrollTrigger.getAll()).toHaveLength(0)
  })

  it('leaves everything as it is when the person asked for less motion', () => {
    // Arrange
    stubMedia(false)

    // Act
    render(page)

    // Assert
    expect(ScrollTrigger.getAll()).toHaveLength(0)
    expect(screen.getByText('Texto que sube').style.opacity).toBe('')
  })
})
