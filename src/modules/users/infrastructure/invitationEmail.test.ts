import type { Mailer } from '@shared/domain'

import { createInvitationSender } from './invitationEmail'

const email = {
  to: 'marco@navike21.com',
  name: 'Marco Paz',
  invitedBy: 'José Iván',
  link: new URL('https://navike21.com/admin/invitacion?token=abc'),
  expiresAt: new Date('2026-12-16T17:00:00Z'),
}

describe('createInvitationSender', () => {
  it('names who invited the person in the subject', async () => {
    // Arrange
    const send = vi.fn<Mailer['send']>(async () => ({
      ok: true,
      value: undefined,
    }))
    const sender = createInvitationSender(() => ({ send }))

    // Act
    const sent = await sender.send(email)

    // Assert
    expect(sent).toBe(true)
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'marco@navike21.com',
        subject: 'José Iván te invitó al gestor de navike21',
      }),
    )
  })

  it('returns false when the mailer fails', async () => {
    // Arrange
    const send = vi.fn<Mailer['send']>(async () => ({
      ok: false,
      error: { code: 'MAIL_NOT_SENT', reason: 'timeout' },
    }))
    const sender = createInvitationSender(() => ({ send }))

    // Act
    const sent = await sender.send(email)

    // Assert
    expect(sent).toBe(false)
  })
})
