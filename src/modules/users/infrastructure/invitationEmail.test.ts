import type { TemplateMailer } from '@shared/infrastructure/mail'

import { createInvitationSender } from './invitationEmail'

const email = {
  to: 'marco@navike21.com',
  name: 'Marco Paz',
  invitedBy: 'José Iván',
  role: 'editor',
  link: new URL('https://navike21.com/admin/invitacion/abc'),
  expiresAt: new Date('2026-12-16T17:00:00Z'),
} as const

describe('createInvitationSender', () => {
  it('names who invited the person and the role in Spanish', async () => {
    // Arrange
    const send = vi.fn<TemplateMailer['send']>(async () => true)
    const sender = createInvitationSender({ send })

    // Act
    const sent = await sender.send(email)

    // Assert
    expect(sent).toBe(true)
    const [to, template] = send.mock.calls[0] ?? []
    expect(to).toBe('marco@navike21.com')
    expect(template?.subject).toBe('José Iván te invitó al gestor de navike21')
    expect(template?.blocks).toContainEqual(
      expect.objectContaining({
        kind: 'details',
        rows: expect.arrayContaining([{ label: 'Rol', value: 'Editor' }]),
      }),
    )
  })

  it('shows the admin role as Administrador', async () => {
    // Arrange
    const send = vi.fn<TemplateMailer['send']>(async () => true)
    const sender = createInvitationSender({ send })

    // Act
    await sender.send({ ...email, role: 'admin' })

    // Assert
    expect(send.mock.calls[0]?.[1].blocks).toContainEqual(
      expect.objectContaining({
        rows: expect.arrayContaining([
          { label: 'Rol', value: 'Administrador' },
        ]),
      }),
    )
  })

  it('returns false when the email could not be sent', async () => {
    // Arrange
    const sender = createInvitationSender({ send: async () => false })

    // Act
    const sent = await sender.send(email)

    // Assert
    expect(sent).toBe(false)
  })
})
