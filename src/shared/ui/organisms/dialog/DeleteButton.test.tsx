import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type { FormState } from '../../lib'
import { DeleteButton } from './DeleteButton'

const mocks = vi.hoisted(() => ({
  success: vi.fn<(message: string) => void>(),
}))

vi.mock('../toaster', () => ({ toast: { success: mocks.success } }))

const renderButton = (result: FormState) => {
  const action = vi.fn<
    (previous: FormState, formData: FormData) => Promise<FormState>
  >(async () => result)
  render(
    <DeleteButton
      id="item-1"
      action={action}
      title="¿Borrar a Ana?"
      detail="Se borra para siempre."
      accessibleLabel="Borrar a Ana"
    />,
  )
  return action
}

describe('DeleteButton', () => {
  it('asks first, then sends the id and shows a notice', async () => {
    // Arrange
    const action = renderButton({ status: 'success', message: 'Borrado.' })

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Borrar a Ana' }))
    await userEvent.click(screen.getByRole('button', { name: 'Sí, borrar' }))

    // Assert
    expect(action.mock.calls[0]?.[1].get('id')).toBe('item-1')
    await waitFor(() => {
      expect(mocks.success).toHaveBeenCalledWith('Borrado.')
    })
  })

  it('keeps the dialog open with the problem when it fails', async () => {
    // Arrange
    renderButton({ status: 'error', message: 'Ya no existe.' })

    // Act
    await userEvent.click(screen.getByRole('button', { name: 'Borrar a Ana' }))
    await userEvent.click(screen.getByRole('button', { name: 'Sí, borrar' }))

    // Assert
    expect(screen.getByText('Ya no existe.')).toBeInTheDocument()
    expect(mocks.success).not.toHaveBeenCalled()
  })
})
