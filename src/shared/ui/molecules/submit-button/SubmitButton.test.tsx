import { render, screen } from '@testing-library/react'
import type * as ReactDom from 'react-dom'

import { SubmitButton } from './SubmitButton'

const useFormStatus = vi.hoisted(() => vi.fn<() => { pending: boolean }>())

vi.mock('react-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof ReactDom>()),
  useFormStatus,
}))

describe('SubmitButton', () => {
  it('submits with the given label while idle', () => {
    // Arrange
    useFormStatus.mockReturnValue({ pending: false })
    render(<SubmitButton pendingLabel="Guardando…">Guardar</SubmitButton>)

    // Act
    const button = screen.getByRole('button', { name: 'Guardar' })

    // Assert
    expect(button).toHaveAttribute('type', 'submit')
    expect(button).toBeEnabled()
  })

  it('shows the pending label and spinner while the form is sending', () => {
    // Arrange
    useFormStatus.mockReturnValue({ pending: true })
    render(
      <SubmitButton variant="danger" pendingLabel="Borrando…">
        Sí, borrar
      </SubmitButton>,
    )

    // Act
    const button = screen.getByRole('button', { name: 'Borrando…' })

    // Assert
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByTestId('spinner')).toBeInTheDocument()
  })
})
