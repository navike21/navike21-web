import 'server-only'
import type { Mailer } from '@shared/domain'
import {
  formatLimaDateTime,
  renderEmailHtml,
  renderEmailText,
  type EmailContent,
} from '@shared/infrastructure/mail'

import type { PasswordResetSender } from '../domain/authPorts'

export const createPasswordResetSender = (
  getMailer: () => Mailer | null,
): PasswordResetSender => ({
  async send({ to, name, link, expiresAt }) {
    const mailer = getMailer()
    if (!mailer) return false
    const content: EmailContent = {
      title: 'Crea una nueva contraseña',
      paragraphs: [
        `Hola, ${name}.`,
        'Recibimos un pedido para cambiar la contraseña de tu cuenta del gestor de navike21.',
        `El enlace vence el ${formatLimaDateTime(expiresAt)} y funciona una sola vez.`,
      ],
      action: { label: 'Crear contraseña', url: link },
      footnote:
        'Si no lo pediste tú, ignora este correo: tu contraseña no cambia.',
    }
    const sent = await mailer.send({
      to,
      subject: 'Tu enlace para cambiar la contraseña',
      text: renderEmailText(content),
      html: renderEmailHtml(content),
    })
    return sent.ok
  },
})
