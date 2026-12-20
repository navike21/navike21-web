import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { Toaster } from './Toaster'
import { clearToasts, dismissToast, getServerToasts, toast } from './toastStore'

describe('Toaster', () => {
  afterEach(() => act(() => clearToasts()))

  it('shows a success toast that closes itself when its timer ends', () => {
    // Arrange
    render(<Toaster />)

    // Act
    act(() => {
      toast.success('Cambios guardados', {
        description: 'La web se actualizará en unos segundos.',
      })
    })
    const shown = screen.getByRole('listitem')
    fireEvent.animationEnd(screen.getByTestId('toast-timer'))

    // Assert
    expect(shown).toHaveTextContent('Cambios guardados')
    expect(shown).toHaveTextContent('La web se actualizará en unos segundos.')
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    expect(screen.getByRole('list')).toHaveAttribute('aria-live', 'polite')
  })

  it('keeps an error until it is closed by hand', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<Toaster />)
    act(() => {
      toast.error('No se pudo guardar')
    })

    // Act
    const shown = screen.getByRole('listitem')
    const timer = screen.queryByTestId('toast-timer')
    await user.click(screen.getByRole('button', { name: 'Cerrar aviso' }))

    // Assert
    expect(shown).toHaveTextContent('No se pudo guardar')
    expect(timer).not.toBeInTheDocument()
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('shows at most four toasts, newest last', () => {
    // Arrange
    render(<Toaster />)

    // Act
    act(() => {
      toast.info('Uno')
      toast.warning('Dos')
      toast.info('Tres')
      toast.info('Cuatro')
      toast.info('Cinco')
    })

    // Assert
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(4)
    expect(items[0]).toHaveTextContent('Dos')
    expect(items[3]).toHaveTextContent('Cinco')
  })

  it('dismisses by id and renders nothing on the server', () => {
    // Arrange
    render(<Toaster />)
    let id = 0
    act(() => {
      id = toast.warning('Falta el texto alternativo')
    })

    // Act
    act(() => dismissToast(id))

    // Assert
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    expect(getServerToasts()).toEqual([])
  })
})
