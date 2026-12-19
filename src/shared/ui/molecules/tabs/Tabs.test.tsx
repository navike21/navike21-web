import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Tabs } from './Tabs'

const TABS = [
  { id: 'content', label: 'Contenido' },
  { id: 'seo', label: 'SEO' },
  { id: 'gallery', label: 'Galería', disabled: true },
] as const

const renderTabs = (onValueChange?: (id: string) => void) =>
  render(
    <Tabs
      label="Secciones del proyecto"
      tabs={TABS}
      {...(onValueChange ? { onValueChange } : {})}
    >
      {(selected) => <p>Panel {selected}</p>}
    </Tabs>,
  )

describe('Tabs', () => {
  it('shows the first enabled tab and links it to its panel', () => {
    // Arrange
    renderTabs()

    // Act
    const tab = screen.getByRole('tab', { name: 'Contenido' })

    // Assert
    expect(
      screen.getByRole('tablist', { name: 'Secciones del proyecto' }),
    ).toBeInTheDocument()
    expect(tab).toHaveAttribute('aria-selected', 'true')
    expect(
      screen.getByRole('tabpanel', { name: 'Contenido' }),
    ).toHaveTextContent('Panel content')
    expect(screen.getByRole('tab', { name: 'SEO' })).toHaveAttribute(
      'tabindex',
      '-1',
    )
  })

  it('changes tab with a click and with the arrows', async () => {
    // Arrange
    const user = userEvent.setup()
    const onValueChange = vi.fn<(id: string) => void>()
    renderTabs(onValueChange)

    // Act
    await user.click(screen.getByRole('tab', { name: 'SEO' }))
    await user.keyboard('{ArrowRight}')

    // Assert
    expect(onValueChange).toHaveBeenNthCalledWith(1, 'seo')
    expect(onValueChange).toHaveBeenNthCalledWith(2, 'content')
    expect(screen.getByRole('tab', { name: 'Contenido' })).toHaveFocus()
    expect(screen.getByText('Panel content')).toBeInTheDocument()
  })

  it('follows a controlled value and ignores keys it does not use', async () => {
    // Arrange
    const user = userEvent.setup()
    render(
      <Tabs label="Secciones" tabs={TABS} value="seo">
        {(selected) => <p>Panel {selected}</p>}
      </Tabs>,
    )

    // Act
    await user.click(screen.getByRole('tab', { name: 'SEO' }))
    await user.keyboard('{Enter}')

    // Assert
    expect(screen.getByText('Panel seo')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Galería' })).toBeDisabled()
  })
})
