import { createSmtpMailer } from './smtpMailer'

const sendMail = vi.fn<(message: unknown) => Promise<void>>()

vi.mock('nodemailer', () => ({
  createTransport: () => ({ sendMail }),
}))

const env = {
  SMTP_HOST: 'mail.navike21.com',
  SMTP_PORT: 465,
  SMTP_USER: 'hola@navike21.com',
  SMTP_PASSWORD: 'secret',
  SMTP_FROM: 'navike21 <hola@navike21.com>',
}

const message = {
  to: 'ana@navike21.com',
  subject: 'Hola',
  text: 'Hola',
  html: '<p>Hola</p>',
}

describe('createSmtpMailer', () => {
  it('sends the message from the configured address', async () => {
    // Arrange
    sendMail.mockResolvedValueOnce(undefined)
    const mailer = createSmtpMailer(env)

    // Act
    const result = await mailer.send(message)

    // Assert
    expect(result.ok).toBe(true)
    expect(sendMail).toHaveBeenCalledWith({ from: env.SMTP_FROM, ...message })
  })

  it('returns an error result when the SMTP server fails', async () => {
    // Arrange
    sendMail.mockRejectedValueOnce(new Error('connection refused'))
    const mailer = createSmtpMailer(env)

    // Act
    const result = await mailer.send(message)

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: 'MAIL_NOT_SENT', reason: 'connection refused' },
    })
  })
})
