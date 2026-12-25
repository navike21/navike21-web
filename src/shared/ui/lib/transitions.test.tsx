import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  LANDING_TEXT,
  LANDING_VEIL,
  PageTransition,
  SharedElement,
  sharedName,
  StillHeader,
} from './transitions'

describe('sharedName', () => {
  it('joins the kind and the id', () => {
    expect(sharedName('project-cover', 'b1c2')).toBe('project-cover-b1c2')
  })

  it('keeps only letters, digits and dashes, in lower case', () => {
    expect(sharedName('service-photo', 'Web y Apps/2')).toBe(
      'service-photo-web-y-apps-2',
    )
  })
})

describe('landing layers', () => {
  it('name the veil and the text with their own classes', () => {
    expect([LANDING_VEIL, LANDING_TEXT]).toEqual([
      'landing-veil',
      'landing-text',
    ])
  })
})

describe('transitions', () => {
  it('render their content unchanged', () => {
    render(
      <PageTransition>
        <StillHeader>
          <header>Menú</header>
        </StillHeader>
        <SharedElement kind="project-cover" id="tentaciones">
          <figure aria-label="Portada de Tentaciones" />
        </SharedElement>
        <h1 className={LANDING_TEXT}>Tentaciones</h1>
      </PageTransition>,
    )
    expect(screen.getByRole('banner')).toHaveTextContent('Menú')
    expect(
      screen.getByRole('figure', { name: 'Portada de Tentaciones' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Tentaciones' }),
    ).toBeInTheDocument()
  })
})
