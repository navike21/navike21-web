import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'

import { ConfirmDialog } from './ConfirmDialog'
import { Dialog } from './Dialog'

const Harness = ({ onClose }: { readonly onClose: () => void }) => {
  const [open, setOpen] = useState(true)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir
      </button>
      <Dialog
        open={open}
        onClose={() => {
          onClose()
          setOpen(false)
        }}
        title="Elegir imagen"
        footer={<span>Pie</span>}
      >
        <p>Contenido</p>
      </Dialog>
    </>
  )
}

describe('Dialog', () => {
  it('opens as a modal named by its title', () => {
    // Arrange
    render(<Harness onClose={() => undefined} />)

    // Act
    const dialog = screen.getByRole('dialog', { name: 'Elegir imagen' })

    // Assert
    expect(dialog).toHaveAttribute('open')
    expect(screen.getByText('Contenido')).toBeInTheDocument()
    expect(screen.getByText('Pie')).toBeInTheDocument()
  })

  it('closes once with the close button and opens again', async () => {
    // Arrange
    const user = userEvent.setup()
    const onClose = vi.fn<() => void>()
    render(<Harness onClose={onClose} />)

    // Act
    await user.click(screen.getByRole('button', { name: 'Cerrar' }))
    const closed = screen.queryByRole('dialog')
    await user.click(
      screen.getByRole('button', { name: 'Abrir', hidden: true }),
    )

    // Assert
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(closed).not.toBeInTheDocument()
    expect(screen.getByRole('dialog')).toHaveAttribute('open')
  })

  it('closes when the backdrop is clicked but not the panel content', async () => {
    // Arrange
    const user = userEvent.setup()
    const onClose = vi.fn<() => void>()
    render(<Harness onClose={onClose} />)
    const dialog = screen.getByRole('dialog')

    // Act
    await user.click(screen.getByText('Contenido'))
    const afterContent = onClose.mock.calls.length
    await user.click(dialog)

    // Assert
    expect(afterContent).toBe(0)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose when the parent closes it', () => {
    // Arrange
    const onClose = vi.fn<() => void>()
    const { rerender } = render(<Dialog open onClose={onClose} title="Aviso" />)

    // Act
    rerender(<Dialog open={false} onClose={onClose} title="Aviso" />)

    // Assert
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('ConfirmDialog', () => {
  it('runs the action with its fields and shows a problem', async () => {
    // Arrange
    const user = userEvent.setup()
    const action = vi.fn<(data: FormData) => void>()
    render(
      <ConfirmDialog
        open
        onClose={() => undefined}
        title="¿Borrar este proyecto?"
        action={action}
        confirmLabel="Sí, borrar"
        pendingLabel="Borrando…"
        problem="No se pudo borrar."
      >
        <input type="hidden" name="id" value="p1" />
        <p>No se puede deshacer.</p>
      </ConfirmDialog>,
    )

    // Act
    await user.click(screen.getByRole('button', { name: 'Sí, borrar' }))

    // Assert
    expect(action).toHaveBeenCalledTimes(1)
    expect(action.mock.calls[0]?.[0].get('id')).toBe('p1')
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo borrar.')
  })

  it('cancels with the secondary button and supports a neutral tone', async () => {
    // Arrange
    const user = userEvent.setup()
    const onClose = vi.fn<() => void>()
    render(
      <ConfirmDialog
        open
        onClose={onClose}
        title="¿Publicar ahora?"
        action={() => undefined}
        confirmLabel="Publicar"
        pendingLabel="Publicando…"
        cancelLabel="Todavía no"
        tone="default"
      >
        <p>La web se actualiza en segundos.</p>
      </ConfirmDialog>,
    )

    // Act
    await user.click(screen.getByRole('button', { name: 'Todavía no' }))

    // Assert
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Publicar' })).toBeInTheDocument()
  })
})
