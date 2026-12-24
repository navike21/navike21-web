import { render, screen } from '@testing-library/react'

import { HighlightedText } from '../home/highlight'
import { DIM_WORD, LightUpWords } from './LightUpWords'

/** Answers every media query as allowed or not. */
const stubMedia = (matches: boolean): void => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
}

const renderTitle = () =>
  render(
    <h2>
      <LightUpWords>
        <HighlightedText text="Lo que recibes" phrases={['recibes']} byWord />
      </LightUpWords>
    </h2>,
  )

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('LightUpWords', () => {
  it('hands every word to the scroll', () => {
    // Arrange
    stubMedia(true)

    // Act
    renderTitle()

    // Assert
    expect(screen.getByText('recibes').style.opacity).not.toBe('')
    expect(DIM_WORD).toBeLessThan(1)
  })

  it('shows the title as it is with reduced motion', () => {
    // Arrange
    stubMedia(false)

    // Act
    renderTitle()

    // Assert
    expect(screen.getByText('Lo').style.opacity).toBe('')
    expect(screen.getByRole('heading')).toHaveTextContent('Lo que recibes')
  })
})
