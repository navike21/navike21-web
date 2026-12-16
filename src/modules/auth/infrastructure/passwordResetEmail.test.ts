import type { Mailer } from '@shared/domain'

import { createPasswordResetSender } from './passwordResetEmail'

const email = {
  to: 'ivan@navike21.com',
  name: 'José Iván',
  link: new URL('https://navike21.com/admin/nueva-contrasena?token=abc'),
  expiresAt: new Date('2026-12-14T17:00:00Z'),
}

describe('createPasswordResetSender', () => {
  it('sends the reset link by email', async () => {
    // Arrange
    const send = vi.fn<Mailer['send']>(async () => ({
      ok: true,
      value: undefined,
    }))
    const sender = createPasswordResetSender(() => ({ send }))

    // Act
    const sent = await sender.send(email)

    // Assert
    expect(sent).toBe(true)
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'ivan@navike21.com',
        subject: 'Tu enlace para cambiar la contraseña',
        text: expect.stringContaining(email.link.href),
      }),
    )
  })

  it('returns false when SMTP is not configured', async () => {
    // Arrange
    const sender = createPasswordResetSender(() => null)

    // Act
    const sent = await sender.send(email)

    // Assert
    expect(sent).toBe(false)
  })
})
