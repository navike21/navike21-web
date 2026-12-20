import { render, screen } from '@testing-library/react'

import { AdminNavLink } from './AdminNavLink'

vi.mock('next/navigation', () => ({ usePathname: () => '/admin/mensajes' }))

describe('AdminNavLink', () => {
  it('shows a count of new items and hides it at zero', () => {
    // Arrange
    render(
      <>
        <AdminNavLink
          href="/admin/mensajes"
          icon={null}
          label="Mensajes"
          badge={3}
        />
        <AdminNavLink
          href="/admin/biblioteca"
          icon={null}
          label="Biblioteca"
          badge={0}
        />
      </>,
    )

    // Act
    const messages = screen.getByRole('link', { name: 'Mensajes 3 nuevos' })

    // Assert
    expect(messages).toHaveAttribute('aria-current', 'page')
    expect(
      screen.getByRole('link', { name: 'Biblioteca' }),
    ).not.toHaveAttribute('aria-current')
  })
})
