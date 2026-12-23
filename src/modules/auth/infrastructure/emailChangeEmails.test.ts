import type { TemplateMailer } from '@shared/infrastructure/mail'

import { createEmailChangeSender } from './emailChangeEmails'

describe('createEmailChangeSender', () => {
  it('sends the link to the new address and the notice to the old one', async () => {
    // Arrange
    const send = vi.fn<TemplateMailer['send']>(async () => true)
    const sender = createEmailChangeSender({ send })
    const link = new URL('https://navike21.com/admin/confirmar-correo/abc')

    // Act
    await sender.sendConfirmation({
      to: 'nuevo@navike21.com',
      name: 'José Iván',
      link,
      expiresAt: new Date('2026-12-24T12:00:00Z'),
    })
    await sender.sendNotice({
      to: 'ivan@navike21.com',
      name: 'José Iván',
      newEmail: 'nuevo@navike21.com',
      changedAt: new Date('2026-12-23T12:00:00Z'),
    })

    // Assert
    expect(
      send.mock.calls.map(([to, template]) => [to, template.subject]),
    ).toEqual([
      ['nuevo@navike21.com', 'Confirma tu nuevo correo del gestor'],
      ['ivan@navike21.com', 'Tu correo del gestor cambió'],
    ])
  })
})
