import { render, screen } from '@testing-library/react'

import { SocialLink } from './SocialLink'

describe('SocialLink', () => {
  it('shows the official glyph and keeps the network name for screen readers', () => {
    // Arrange
    const profile = {
      network: 'youtube' as const,
      label: 'YouTube',
      href: 'https://www.youtube.com/@navike21',
    }

    // Act
    render(<SocialLink profile={profile} />)

    // Assert
    const link = screen.getByRole('link', { name: 'YouTube' })
    expect(link).toHaveAttribute('href', profile.href)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(link).not.toHaveTextContent('YouTube')
  })

  it('writes the name when the network has no glyph', () => {
    // Arrange
    const profile = {
      network: 'linkedin' as const,
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/company/navike21',
    }

    // Act
    render(<SocialLink profile={profile} />)

    // Assert
    const link = screen.getByRole('link', { name: 'LinkedIn' })
    expect(link).toHaveTextContent('LinkedIn')
    expect(link.querySelector('svg')).toBeNull()
  })
})
