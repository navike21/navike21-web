import { render, screen } from '@testing-library/react'

import { EmptyState } from './EmptyState'

describe('empty state', () => {
  it('shows the title, the explanation and the actions', () => {
    // Arrange
    const actions = <button type="button">Volver al resumen</button>

    // Act
    render(
      <EmptyState
        icon={<svg />}
        title="Esta sección es solo para administradores"
        description="Pídeselo a una persona administradora."
        actions={actions}
      />,
    )

    // Assert
    expect(
      screen.getByRole('heading', {
        name: 'Esta sección es solo para administradores',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Volver al resumen' }),
    ).toBeVisible()
  })
})
