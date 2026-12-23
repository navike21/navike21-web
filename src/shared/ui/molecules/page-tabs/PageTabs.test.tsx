import { render, screen } from '@testing-library/react'

import { PageTabs } from './PageTabs'

describe('PageTabs', () => {
  it('links each tab and marks the current page', () => {
    // Arrange
    render(
      <PageTabs
        label="Ajustes"
        current="/admin/mi-cuenta"
        tabs={[
          { href: '/admin/ajustes', label: 'Sitio' },
          { href: '/admin/mi-cuenta', label: 'Mi cuenta' },
        ]}
      />,
    )

    // Act
    const current = screen.getByRole('link', { name: 'Mi cuenta' })

    // Assert
    expect(
      screen.getByRole('navigation', { name: 'Ajustes' }),
    ).toBeInTheDocument()
    expect(current).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Sitio' })).not.toHaveAttribute(
      'aria-current',
    )
  })
})
