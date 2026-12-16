import type { TemplateMailer } from '@shared/infrastructure/mail'

import { createPasswordChangedSender } from './passwordChangedEmail'

describe('createPasswordChangedSender', () => {
  it('links the notice to password recovery', async () => {
    // Arrange
    const send = vi.fn<TemplateMailer['send']>(async () => true)
    const recoverUrl = new URL(
      'https://navike21.com/admin/recuperar-contrasena',
    )
    const sender = createPasswordChangedSender({ send }, () => recoverUrl)

    // Act
    const sent = await sender.send({
      to: 'ivan@navike21.com',
      name: 'José Iván',
      changedAt: new Date('2026-12-15T00:42:00Z'),
    })

    // Assert
    expect(sent).toBe(true)
    const template = send.mock.calls[0]?.[1]
    expect(template?.subject).toBe('Tu contraseña del gestor cambió')
    expect(template?.blocks).toContainEqual(
      expect.objectContaining({
        kind: 'button',
        action: { label: 'Recuperar mi cuenta', url: recoverUrl },
      }),
    )
  })
})
