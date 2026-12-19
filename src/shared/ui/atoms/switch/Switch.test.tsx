import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Switch } from './Switch'

describe('Switch', () => {
  it('reports the next value when pressed', async () => {
    // Arrange
    const user = userEvent.setup()
    const onCheckedChange = vi.fn<(checked: boolean) => void>()
    render(
      <Switch
        checked={false}
        onCheckedChange={onCheckedChange}
        aria-label="Destacado"
      />,
    )
    const toggle = screen.getByRole('switch', { name: 'Destacado' })

    // Act
    await user.click(toggle)

    // Assert
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    expect(toggle).toHaveAttribute('type', 'button')
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it('works from the keyboard', async () => {
    // Arrange
    const user = userEvent.setup()
    const onCheckedChange = vi.fn<(checked: boolean) => void>()
    render(
      <Switch checked onCheckedChange={onCheckedChange} aria-label="Avisos" />,
    )

    // Act
    await user.tab()
    await user.keyboard(' ')

    // Assert
    expect(screen.getByRole('switch')).toHaveFocus()
    expect(onCheckedChange).toHaveBeenCalledWith(false)
  })

  it('lets a click handler cancel the change and stays still when disabled', async () => {
    // Arrange
    const user = userEvent.setup()
    const onCheckedChange = vi.fn<(checked: boolean) => void>()
    const { rerender } = render(
      <Switch
        checked={false}
        onCheckedChange={onCheckedChange}
        onClick={(event) => event.preventDefault()}
        aria-label="Destacado"
      />,
    )

    // Act
    await user.click(screen.getByRole('switch'))
    rerender(
      <Switch
        checked={false}
        onCheckedChange={onCheckedChange}
        disabled
        aria-label="Destacado"
      />,
    )
    await user.click(screen.getByRole('switch'))

    // Assert
    expect(onCheckedChange).not.toHaveBeenCalled()
  })
})
