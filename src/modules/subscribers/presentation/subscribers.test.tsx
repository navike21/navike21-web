import { act, fireEvent, render, screen } from '@testing-library/react'

import type * as SubscriberUseCases from '../application/subscriberUseCases'
import type { Subscriber } from '../domain/subscriber'
import { formatConsentDate } from './subscriberLabels'
import { SubscribersScreen } from './SubscribersScreen'
import { WaitlistForm } from './WaitlistForm'

type UseCases = typeof SubscriberUseCases

const mocks = vi.hoisted(() => ({
  join: vi.fn<
    (state: unknown, formData: FormData) => Promise<Record<string, unknown>>
  >(),
  list: vi.fn<UseCases['listSubscribers']>(),
  requireUser: vi.fn<() => Promise<unknown>>(async () => ({ role: 'editor' })),
  noticeStatus: vi.fn<() => Promise<{ total: number; sent: number }>>(
    async () => ({ total: 3, sent: 1 }),
  ),
  hasLaunched: vi.fn<() => boolean>(() => false),
}))

vi.mock('./waitlistActions', () => ({ joinWaitlistAction: mocks.join }))
vi.mock('@modules/auth', () => ({
  requireUser: mocks.requireUser,
  canManageUsers: (role: unknown) => role === 'admin',
}))
vi.mock('@shared/infrastructure/config', () => ({
  hasLaunched: mocks.hasLaunched,
}))
vi.mock('./launchNoticeActions', () => ({
  sendLaunchNoticeAction: vi.fn<() => Promise<unknown>>(),
}))
vi.mock('../application/launchNoticeUseCases', () => ({
  getLaunchNoticeStatus: mocks.noticeStatus,
}))
vi.mock('./subscriberActions', () => ({
  deleteSubscriberAction: vi.fn<() => Promise<{ status: 'idle' }>>(),
}))
vi.mock('../application/subscriberUseCases', () => ({
  listSubscribers: mocks.list,
}))
vi.mock('../composition', () => ({ getSubscriberDeps: () => ({}) }))

const SUBSCRIBER: Subscriber = {
  id: '6a1f2b3c-1111-4c3d-9a0a-0a1b2c3d4e5f',
  email: 'ana@gmail.com',
  name: null,
  source: 'coming_soon',
  consentAt: new Date('2026-12-14T13:02:00Z'),
  createdAt: new Date('2026-12-14T13:02:00Z'),
}

const renderForm = () =>
  render(
    <WaitlistForm
      contactEmail="contacto@navike21.com"
      privacyHref="/politica-de-privacidad"
    />,
  )

describe('waitlist form', () => {
  it('links the privacy policy under the email field', () => {
    // Arrange
    renderForm()

    // Act
    const link = screen.getByRole('link', { name: 'Política de privacidad' })

    // Assert
    expect(screen.getByLabelText('Tu correo')).toHaveAttribute('type', 'email')
    expect(link).toHaveAttribute('href', '/politica-de-privacidad')
  })

  it('shows the confirmation once the email is saved', async () => {
    // Arrange
    mocks.join.mockResolvedValue({
      status: 'success',
      message: 'Listo, te avisaremos el viernes 1 de enero.',
    })
    renderForm()

    // Act
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Avísame/ }))
    })

    // Assert
    expect(screen.getByRole('status')).toHaveTextContent(
      'Listo, te avisaremos el viernes 1 de enero.',
    )
    expect(
      screen.getByRole('link', { name: 'contacto@navike21.com' }),
    ).toHaveAttribute('href', 'mailto:contacto@navike21.com')
  })

  it('marks the field and explains the error', async () => {
    // Arrange
    mocks.join.mockResolvedValue({
      status: 'error',
      fieldErrors: { email: 'Escribe tu correo para avisarte.' },
    })
    renderForm()
    fireEvent.change(screen.getByLabelText('Tu correo'), {
      target: { value: 'ana@gmail' },
    })

    // Act
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Avísame/ }))
    })

    // Assert
    const field = screen.getByLabelText('Tu correo')
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveValue('ana@gmail')
    expect(
      screen.getByText('Escribe tu correo para avisarte.'),
    ).toBeInTheDocument()
  })
})

describe('subscribers screen', () => {
  it('lists each person with the source and the consent date', async () => {
    // Arrange
    mocks.list.mockResolvedValue({ subscribers: [SUBSCRIBER], total: 3 })

    // Act
    render(await SubscribersScreen({ searchParams: { q: ' ana ' } }))

    // Assert
    expect(mocks.list).toHaveBeenCalledWith({}, { search: 'ana' })
    expect(screen.getByText('ana@gmail.com')).toBeInTheDocument()
    expect(screen.getByText('Sin nombre')).toBeInTheDocument()
    expect(screen.getByText('En construcción')).toBeInTheDocument()
    expect(screen.getByText('14 dic 2026, 8:02')).toBeInTheDocument()
    expect(screen.getByText('3 suscriptores · mostrando 1')).toBeInTheDocument()
  })

  it.each([
    [{}, /Todavía nadie dejó su correo/],
    [{ q: 'zzz' }, /No hay suscriptores que coincidan/],
  ])('explains an empty list for %j', async (searchParams, message) => {
    // Arrange
    mocks.list.mockResolvedValue({ subscribers: [], total: 0 })

    // Act
    render(await SubscribersScreen({ searchParams }))

    // Assert
    expect(screen.getByText(message)).toBeInTheDocument()
    expect(screen.getByText('0 suscriptores')).toBeInTheDocument()
  })

  it('shows the delete button only to an admin', async () => {
    // Arrange
    mocks.list.mockResolvedValue({ subscribers: [SUBSCRIBER], total: 1 })
    mocks.requireUser.mockResolvedValueOnce({ role: 'editor' })
    const { unmount } = render(await SubscribersScreen({ searchParams: {} }))
    expect(
      screen.queryByRole('button', { name: 'Borrar ana@gmail.com' }),
    ).not.toBeInTheDocument()
    unmount()
    mocks.requireUser.mockResolvedValueOnce({ role: 'admin' })

    // Act
    render(await SubscribersScreen({ searchParams: {} }))
    await act(async () => {
      fireEvent.click(
        screen.getByRole('button', { name: 'Borrar ana@gmail.com' }),
      )
    })

    // Assert
    expect(
      screen.getByRole('dialog', { name: '¿Borrar ana@gmail.com?' }),
    ).toBeInTheDocument()
  })

  it('writes one subscriber in singular', async () => {
    // Arrange
    mocks.list.mockResolvedValue({ subscribers: [SUBSCRIBER], total: 1 })

    // Act
    render(await SubscribersScreen({ searchParams: {} }))

    // Assert
    expect(screen.getByText('1 suscriptor')).toBeInTheDocument()
    expect(formatConsentDate(new Date('2026-09-02T23:05:00Z'))).toBe(
      '2 set 2026, 18:05',
    )
  })
})

describe('launch notice card', () => {
  beforeEach(() => {
    mocks.list.mockResolvedValue({ subscribers: [SUBSCRIBER], total: 3 })
  })

  it('stays hidden from editors', async () => {
    // Arrange
    mocks.requireUser.mockResolvedValueOnce({ role: 'editor' })

    // Act
    render(await SubscribersScreen({ searchParams: {} }))

    // Assert
    expect(screen.queryByText('Aviso de apertura')).not.toBeInTheDocument()
    expect(mocks.noticeStatus).not.toHaveBeenCalled()
  })

  it('waits for the launch before it lets the admin send', async () => {
    // Arrange
    mocks.requireUser.mockResolvedValueOnce({ role: 'admin' })
    mocks.hasLaunched.mockReturnValueOnce(false)

    // Act
    render(await SubscribersScreen({ searchParams: {} }))

    // Assert
    expect(
      screen.getByText(
        'Sale solo el viernes 1 de enero a las 9:00 (hora de Lima). Este botón queda de respaldo desde las 00:00.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Enviar aviso' })).toBeDisabled()
  })

  it('shows the progress once the site is open', async () => {
    // Arrange
    mocks.requireUser.mockResolvedValueOnce({ role: 'admin' })
    mocks.hasLaunched.mockReturnValueOnce(true)

    // Act
    render(await SubscribersScreen({ searchParams: {} }))

    // Assert
    expect(
      screen.getByText('Aviso enviado a 1 de 3 personas.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Enviar aviso' })).toBeEnabled()
  })
})
