import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Select } from './Select'

const OPTIONS = [
  { value: 'web', label: 'Sitio web' },
  { value: 'shop', label: 'Tienda en línea' },
  { value: 'apps', label: 'App móvil', disabled: true },
  { value: 'brand', label: 'Identidad de marca' },
] as const

const renderSelect = (props: Partial<Parameters<typeof Select>[0]> = {}) => {
  const onChange = vi.fn<(value: string) => void>()
  render(
    <>
      <label htmlFor="category">Categoría</label>
      <Select id="category" options={OPTIONS} onChange={onChange} {...props} />
      <button type="button">Fuera</button>
    </>,
  )
  return {
    onChange,
    trigger: screen.getByRole('combobox', { name: 'Categoría' }),
  }
}

describe('Select', () => {
  it('shows the placeholder until something is chosen', () => {
    // Arrange
    const { trigger } = renderSelect({ placeholder: 'Elige una categoría' })

    // Act
    const text = trigger.textContent

    // Assert
    expect(text).toBe('Elige una categoría')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens on click, marks the chosen option and picks another', async () => {
    // Arrange
    const user = userEvent.setup()
    const { trigger, onChange } = renderSelect({ defaultValue: 'web' })

    // Act
    await user.click(trigger)
    const selected = screen.getByRole('option', { name: 'Sitio web' })
    await user.click(screen.getByRole('option', { name: 'Identidad de marca' }))

    // Assert
    expect(selected).toHaveAttribute('aria-selected', 'true')
    expect(onChange).toHaveBeenCalledWith('brand')
    expect(trigger).toHaveTextContent('Identidad de marca')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('moves with the arrow keys, skips disabled options and picks with Enter', async () => {
    // Arrange
    const user = userEvent.setup()
    const { trigger, onChange } = renderSelect({ value: 'shop' })

    // Act
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    const activeOnOpen = trigger.getAttribute('aria-activedescendant')
    await user.keyboard('{ArrowDown}{Enter}')

    // Assert
    expect(activeOnOpen).toBe('category-option-1')
    expect(onChange).toHaveBeenCalledWith('brand')
  })

  it('jumps with Home and End and closes with Escape without choosing', async () => {
    // Arrange
    const user = userEvent.setup()
    const { trigger, onChange } = renderSelect()

    // Act
    trigger.focus()
    await user.keyboard('{End}')
    const atEnd = trigger.getAttribute('aria-activedescendant')
    await user.keyboard('{Home}')
    const atStart = trigger.getAttribute('aria-activedescendant')
    await user.keyboard('{Escape}')

    // Assert
    expect(atEnd).toBe('category-option-3')
    expect(atStart).toBe('category-option-0')
    expect(onChange).not.toHaveBeenCalled()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('finds an option by typing its first letters', async () => {
    // Arrange
    const user = userEvent.setup()
    const { trigger, onChange } = renderSelect()

    // Act
    trigger.focus()
    await user.keyboard('ti')
    const opened = trigger.getAttribute('aria-expanded')
    await user.keyboard('{Enter}')

    // Assert
    expect(opened).toBe('true')
    expect(onChange).toHaveBeenCalledWith('shop')
  })

  it('keeps the active option while typing and ignores letters with no match', async () => {
    // Arrange
    const user = userEvent.setup()
    const { trigger } = renderSelect()

    // Act
    await user.click(trigger)
    await user.keyboard('i')
    const afterI = trigger.getAttribute('aria-activedescendant')
    await user.keyboard('z')
    const afterZ = trigger.getAttribute('aria-activedescendant')

    // Assert
    expect(afterI).toBe('category-option-3')
    expect(afterZ).toBe('category-option-3')
  })

  it('closes on Tab and when pressing outside', async () => {
    // Arrange
    const user = userEvent.setup()
    const { trigger } = renderSelect()

    // Act
    await user.click(trigger)
    await user.keyboard('{Tab}')
    const afterTab = trigger.getAttribute('aria-expanded')
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Fuera' }))

    // Assert
    expect(afterTab).toBe('false')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('does not choose a disabled option and highlights options under the pointer', async () => {
    // Arrange
    const user = userEvent.setup()
    const { trigger, onChange } = renderSelect()

    // Act
    await user.click(trigger)
    const disabled = screen.getByRole('option', { name: 'App móvil' })
    fireEvent.mouseMove(disabled)
    fireEvent.click(disabled)
    fireEvent.mouseMove(screen.getByRole('option', { name: 'Tienda en línea' }))

    // Assert
    expect(onChange).not.toHaveBeenCalled()
    expect(trigger).toHaveAttribute(
      'aria-activedescendant',
      'category-option-1',
    )
  })

  it('sends its value with the form before onChange runs', async () => {
    // Arrange
    const user = userEvent.setup()
    let sent: FormDataEntryValue | null = null
    render(
      <form
        aria-label="Filtro"
        onSubmit={(event) => {
          event.preventDefault()
          sent = new FormData(event.currentTarget).get('category')
        }}
      >
        <Select
          id="category"
          name="category"
          aria-label="Categoría"
          options={OPTIONS}
          defaultValue="web"
          onChange={() =>
            screen
              .getByRole<HTMLFormElement>('form', { hidden: true })
              .requestSubmit()
          }
        />
      </form>,
    )

    // Act
    await user.click(screen.getByRole('combobox', { name: 'Categoría' }))
    await user.click(screen.getByRole('option', { name: 'Tienda en línea' }))

    // Assert
    expect(sent).toBe('shop')
  })

  it('stays closed when disabled and shows the error state', async () => {
    // Arrange
    const user = userEvent.setup()
    const { trigger } = renderSelect({ disabled: true, invalid: true })

    // Act
    await user.click(trigger)

    // Assert
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
  })

  it('keeps the keyboard click from toggling twice', () => {
    // Arrange
    const { trigger } = renderSelect()

    // Act
    fireEvent.click(trigger, { detail: 0 })

    // Assert
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens with Space, Enter, ArrowUp and Home, and picks with Space', async () => {
    // Arrange
    const user = userEvent.setup()
    const { trigger, onChange } = renderSelect({ defaultValue: 'brand' })
    trigger.focus()

    // Act
    await user.keyboard(' ')
    const withSpace = trigger.getAttribute('aria-activedescendant')
    await user.keyboard('{Escape}{Enter}')
    const withEnter = trigger.getAttribute('aria-expanded')
    await user.keyboard('{Escape}{ArrowUp}{ArrowUp}')
    const afterUp = trigger.getAttribute('aria-activedescendant')
    await user.keyboard('{Escape}{Home}{End}{Home}')
    await user.keyboard(' ')

    // Assert
    expect(withSpace).toBe('category-option-3')
    expect(withEnter).toBe('true')
    expect(afterUp).toBe('category-option-1')
    expect(onChange).toHaveBeenLastCalledWith('web')
  })

  it('starts a new search after a short pause in typing', async () => {
    // Arrange
    const user = userEvent.setup()
    const { trigger } = renderSelect()
    trigger.focus()

    // Act
    await user.keyboard('s')
    await new Promise((resolve) => {
      setTimeout(resolve, 600)
    })
    await user.keyboard('i')

    // Assert
    expect(trigger).toHaveAttribute(
      'aria-activedescendant',
      'category-option-3',
    )
  })

  it('picks an option focused directly with Enter or Space', async () => {
    // Arrange
    const user = userEvent.setup()
    const { trigger, onChange } = renderSelect()
    await user.click(trigger)
    const option = screen.getByRole('option', { name: 'Tienda en línea' })

    // Act
    fireEvent.keyDown(option, { key: 'Tab' })
    const stillOpen = trigger.getAttribute('aria-expanded')
    fireEvent.keyDown(option, { key: ' ' })

    // Assert
    expect(stillOpen).toBe('true')
    expect(onChange).toHaveBeenCalledWith('shop')
  })
})
