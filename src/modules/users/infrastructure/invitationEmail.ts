import 'server-only'
import type { UserRole } from '@modules/auth'
import {
  invitationEmail,
  type TemplateMailer,
} from '@shared/infrastructure/mail'

import type { InvitationSender } from '../domain/userPorts'

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  editor: 'Editor',
}

export const createInvitationSender = (
  mailer: TemplateMailer,
): InvitationSender => ({
  send: ({ to, name, invitedBy, role, link, expiresAt }) =>
    mailer.send(
      to,
      invitationEmail({
        name,
        email: to,
        invitedBy,
        roleLabel: ROLE_LABELS[role],
        link,
        expiresAt,
      }),
    ),
})
