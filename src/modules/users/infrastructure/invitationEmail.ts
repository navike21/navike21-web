import 'server-only'
import type { Mailer } from '@shared/domain'
import {
  formatLimaDateTime,
  renderEmailHtml,
  renderEmailText,
  type EmailContent,
} from '@shared/infrastructure/mail'

import type { InvitationSender } from '../domain/userPorts'

export const createInvitationSender = (
  getMailer: () => Mailer | null,
): InvitationSender => ({
  async send({ to, name, invitedBy, link, expiresAt }) {
    const mailer = getMailer()
    if (!mailer) return false
    const content: EmailContent = {
      title: 'Te invitaron al gestor de navike21',
      paragraphs: [
        `Hola, ${name}.`,
        `${invitedBy} te invitó a editar la web de navike21. Crea tu contraseña para entrar.`,
        `Tienes hasta el ${formatLimaDateTime(expiresAt)} para aceptar la invitación.`,
      ],
      action: { label: 'Crear mi contraseña', url: link },
      footnote: 'Si no esperabas esta invitación, puedes ignorar este correo.',
    }
    const sent = await mailer.send({
      to,
      subject: `${invitedBy} te invitó al gestor de navike21`,
      text: renderEmailText(content),
      html: renderEmailHtml(content),
    })
    return sent.ok
  },
})
