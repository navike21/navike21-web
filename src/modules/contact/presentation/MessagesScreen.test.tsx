import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import type * as ContactUseCases from '../application/contactUseCases'
import type { ContactMessage } from '../domain/message'
import { MessagesScreen } from './MessagesScreen'
import { readNewMessagesCount } from './newMessagesBadge'

type UseCases = typeof ContactUseCases

const ID = '2a6f3d2c-1111-4c3d-9a0a-0a1b2c3d4e5f'
const AT = new Date('2026-12-19T14:24:00Z')

const message = (overrides: Partial<ContactMessage> = {}): ContactMessage => ({
  id: ID,
  name: 'María Ríos',
  email: 'maria@gmail.com',
  phone: '+51987654321',
  services: ['web'],
  body: 'Tengo una pastelería y quiero vender por internet.',
  page: '/',
  status: 'read',
  autoReplySent: true,
  privacyAcceptedAt: AT,
  createdAt: AT,
  updatedAt: AT,
  ...overrides,
})

const mocks = vi.hoisted(() => ({
  listInbox: vi.fn<UseCases['listInbox']>(),
  openMessage: vi.fn<UseCases['openMessage']>(),
  countNewMessages: vi.fn<UseCases['countNewMessages']>(),
}))

const auth = vi.hoisted(() => ({ role: 'editor' }))

vi.mock('@modules/auth', () => ({
  requireUser: async () => ({ role: auth.role }),
  canManageUsers: (role: unknown) => role === 'admin',
}))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn<() => void>() }),
}))
vi.mock('../application/contactUseCases', () => mocks)
vi.mock('../composition', () => ({ getContactDeps: () => ({}) }))
vi.mock('./contactActions', () => ({
  setMessageStatusAction: vi.fn<() => void>(),
  deleteMessageAction: vi.fn<() => Promise<{ status: 'idle' }>>(),
}))

const COUNTS = { new: 1, all: 2, replied: 0, archived: 0 }

describe('messages screen', () => {
  beforeEach(() => {
    mocks.listInbox.mockResolvedValue({
      messages: [
        message({ status: 'new', name: 'Carlos Salazar', id: 'other' }),
        message(),
      ],
      counts: COUNTS,
    })
  })

  it('lists messages with tab counts and asks to pick one', async () => {
    // Arrange
    const searchParams = {}

    // Act
    render(await MessagesScreen({ searchParams }))

    // Assert
    expect(screen.getByRole('link', { name: 'Nuevos · 1' })).toHaveAttribute(
      'href',
      '/admin/mensajes?estado=nuevos',
    )
    expect(screen.getByRole('link', { name: 'Todos · 2' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByText('Nuevo:')).toBeInTheDocument()
    expect(
      screen.getByText('Elige un mensaje de la lista para leerlo.'),
    ).toBeInTheDocument()
    expect(mocks.openMessage).not.toHaveBeenCalled()
  })

  it('opens the chosen message with its replies and status', async () => {
    // Arrange
    mocks.openMessage.mockResolvedValue(message())

    // Act
    render(await MessagesScreen({ searchParams: { id: ID } }))

    // Assert
    const detail = screen.getByRole('article', { name: 'María Ríos' })
    expect(
      within(detail).getByText('maria@gmail.com · +51987654321'),
    ).toBeInTheDocument()
    expect(within(detail).getByText('Formulario de Inicio')).toBeInTheDocument()
    expect(
      within(detail).getByText(/Respuesta automática enviada/),
    ).toBeInTheDocument()
    expect(
      within(detail).getByRole('link', { name: /Responder por correo/ }),
    ).toHaveAttribute('href', expect.stringMatching(/^mailto:maria@gmail\.com/))
    expect(
      within(detail).getByRole('link', { name: /Escribir por WhatsApp/ }),
    ).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/wa\.me\/51987654321/),
    )
    expect(
      within(detail).getByRole('button', { name: /Marcar respondido/ }),
    ).toBeInTheDocument()
    expect(
      within(detail).getByRole('button', { name: /Archivar/ }),
    ).toBeInTheDocument()
  })

  it('lets only an admin delete the open message, after asking', async () => {
    // Arrange
    mocks.openMessage.mockResolvedValue(message())
    render(await MessagesScreen({ searchParams: { id: ID } }))
    expect(
      screen.queryByRole('button', { name: 'Borrar' }),
    ).not.toBeInTheDocument()
    cleanup()
    auth.role = 'admin'

    // Act
    render(await MessagesScreen({ searchParams: { id: ID } }))
    await userEvent.click(screen.getByRole('button', { name: 'Borrar' }))

    // Assert
    expect(
      screen.getByRole('dialog', { name: '¿Borrar el mensaje de María Ríos?' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Sí, borrar' }),
    ).toBeInTheDocument()
    auth.role = 'editor'
  })

  it('offers to restore an archived message that left only WhatsApp', async () => {
    // Arrange
    mocks.openMessage.mockResolvedValue(
      message({ status: 'archived', email: null, autoReplySent: false }),
    )

    // Act
    render(
      await MessagesScreen({ searchParams: { id: ID, estado: 'archivados' } }),
    )

    // Assert
    expect(
      screen.getByRole('button', { name: /Sacar del archivo/ }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: /Responder por correo/ }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByText(/no recibió respuesta automática/),
    ).toBeInTheDocument()
  })

  it('says when the message is gone or the list is empty', async () => {
    // Arrange
    mocks.openMessage.mockResolvedValue(null)
    mocks.listInbox.mockResolvedValue({ messages: [], counts: COUNTS })

    // Act
    render(await MessagesScreen({ searchParams: { id: ID, q: 'zzz' } }))

    // Assert
    expect(screen.getByText('Ese mensaje ya no existe.')).toBeInTheDocument()
    expect(
      screen.getByText('Ningún mensaje coincide con la búsqueda.'),
    ).toBeInTheDocument()
  })

  it('shows a short note for an empty tab and a failed confirmation', async () => {
    // Arrange
    mocks.openMessage.mockResolvedValue(
      message({ autoReplySent: false, status: 'replied', phone: null }),
    )
    mocks.listInbox.mockResolvedValue({ messages: [], counts: COUNTS })

    // Act
    render(
      await MessagesScreen({ searchParams: { id: ID, estado: 'respondidos' } }),
    )

    // Assert
    expect(
      screen.getByText('Aún no marcas mensajes como respondidos.'),
    ).toBeInTheDocument()
    expect(screen.getByText(/no se pudo enviar/)).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Marcar respondido/ }),
    ).not.toBeInTheDocument()
  })

  it('counts new messages for the menu and hides a failure', async () => {
    // Arrange
    mocks.countNewMessages
      .mockResolvedValueOnce(3)
      .mockRejectedValueOnce(new Error('db'))

    // Act
    const counts = [await readNewMessagesCount(), await readNewMessagesCount()]

    // Assert
    expect(counts).toEqual([3, 0])
  })
})
