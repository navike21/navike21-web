import type { FormState } from '@shared/ui'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { LaunchNoticeCard } from './LaunchNoticeCard'

const mocks = vi.hoisted(() => ({
  send: vi.fn<(state: FormState, formData: FormData) => Promise<FormState>>(),
}))

vi.mock('./launchNoticeActions', () => ({ sendLaunchNoticeAction: mocks.send }))

const openDialog = async () => {
  const user = userEvent.setup()
  render(<LaunchNoticeCard total={3} sent={1} launched />)
  await user.click(screen.getByRole('button', { name: 'Enviar aviso' }))
  const dialog = screen.getByRole('dialog', {
    name: '¿Enviar el aviso de apertura?',
  })
  return { user, dialog }
}

describe('launch notice card', () => {
  it('asks before sending and says how many are left', async () => {
    // Arrange
    mocks.send.mockResolvedValue({
      status: 'success',
      message: 'Enviamos el aviso a 2 personas.',
    })
    const { user, dialog } = await openDialog()

    // Act
    await user.click(within(dialog).getByRole('button', { name: 'Sí, enviar' }))

    // Assert
    expect(
      within(dialog).getByText(/Falta enviarlo a 2 personas/),
    ).toBeInTheDocument()
    await waitFor(() => expect(mocks.send).toHaveBeenCalledTimes(1))
  })

  it('shows the problem inside the dialog', async () => {
    // Arrange
    mocks.send.mockResolvedValue({
      status: 'error',
      message: 'No salió ningún aviso.',
    })
    const { user, dialog } = await openDialog()

    // Act
    await user.click(within(dialog).getByRole('button', { name: 'Sí, enviar' }))

    // Assert
    expect(
      await within(dialog).findByText('No salió ningún aviso.'),
    ).toBeInTheDocument()
  })

  it('stays off once everyone has the notice', () => {
    // Arrange
    const props = { total: 2, sent: 2, launched: true }

    // Act
    render(<LaunchNoticeCard {...props} />)

    // Assert
    expect(
      screen.getByText('Aviso enviado a 2 de 2 personas.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Enviar aviso' })).toBeDisabled()
  })
})
