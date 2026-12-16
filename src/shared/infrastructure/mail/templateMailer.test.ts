import type { Mailer } from '@shared/domain'

import { createTemplateMailer } from './templateMailer'
import { passwordResetEmail } from './templates'

const SITE = new URL('https://navike21.com')
const template = passwordResetEmail({
  name: 'Ana Torres',
  email: 'ana@navike21.com',
  link: new URL('https://navike21.com/admin/nueva-contrasena/abc'),
  expiresAt: new Date('2026-12-15T01:30:00Z'),
})

describe('createTemplateMailer', () => {
  it('renders the template with the site URL and sends it', async () => {
    // Arrange
    const send = vi.fn<Mailer['send']>(async () => ({
      ok: true,
      value: undefined,
    }))
    const mailer = createTemplateMailer(
      () => ({ send }),
      () => SITE,
    )

    // Act
    const sent = await mailer.send('ana@navike21.com', template)

    // Assert
    expect(sent).toBe(true)
    const message = send.mock.calls[0]?.[0]
    expect(message?.to).toBe('ana@navike21.com')
    expect(message?.subject).toBe('Tu enlace para crear una nueva contraseña')
    expect(message?.html).toContain('https://navike21.com/email/')
    expect(message?.text).toContain('Crear contraseña: ')
    expect(message).not.toHaveProperty('replyTo')
  })

  it('passes the reply-to address when it is given', async () => {
    // Arrange
    const send = vi.fn<Mailer['send']>(async () => ({
      ok: true,
      value: undefined,
    }))
    const mailer = createTemplateMailer(
      () => ({ send }),
      () => SITE,
    )

    // Act
    await mailer.send('hola@navike21.com', template, {
      replyTo: 'maria@correo.com',
    })

    // Assert
    expect(send.mock.calls[0]?.[0].replyTo).toBe('maria@correo.com')
  })

  it('returns false when SMTP is not configured', async () => {
    // Arrange
    const mailer = createTemplateMailer(
      () => null,
      () => SITE,
    )

    // Act
    const sent = await mailer.send('ana@navike21.com', template)

    // Assert
    expect(sent).toBe(false)
  })

  it('returns false when the mailer fails', async () => {
    // Arrange
    const mailer = createTemplateMailer(
      () => ({
        send: async () => ({
          ok: false,
          error: { code: 'MAIL_NOT_SENT', reason: 'timeout' },
        }),
      }),
      () => SITE,
    )

    // Act
    const sent = await mailer.send('ana@navike21.com', template)

    // Assert
    expect(sent).toBe(false)
  })
})
