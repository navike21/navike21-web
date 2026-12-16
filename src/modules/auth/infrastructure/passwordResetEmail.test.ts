import type { TemplateMailer } from '@shared/infrastructure/mail'

import { createPasswordResetSender } from './passwordResetEmail'

const email = {
  to: 'ivan@navike21.com',
  name: 'José Iván',
  link: new URL('https://navike21.com/admin/nueva-contrasena/abc'),
  expiresAt: new Date('2026-12-14T17:00:00Z'),
}

describe('createPasswordResetSender', () => {
  it('sends the reset template to the account owner', async () => {
    // Arrange
    const send = vi.fn<TemplateMailer['send']>(async () => true)
    const sender = createPasswordResetSender({ send })

    // Act
    const sent = await sender.send(email)

    // Assert
    expect(sent).toBe(true)
    expect(send).toHaveBeenCalledWith(
      'ivan@navike21.com',
      expect.objectContaining({
        subject: 'Tu enlace para crear una nueva contraseña',
        title: 'Crea una nueva contraseña',
      }),
    )
  })

  it('returns false when the email could not be sent', async () => {
    // Arrange
    const sender = createPasswordResetSender({ send: async () => false })

    // Act
    const sent = await sender.send(email)

    // Assert
    expect(sent).toBe(false)
  })
})
