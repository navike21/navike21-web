import 'server-only'
import {
  buildInvitationUrl,
  issueInvitationToken,
  revokeUserSessions,
} from '@modules/auth'
import { readAppEnv } from '@shared/infrastructure/config'
import { getDatabase } from '@shared/infrastructure/database'
import { createTemplateMailer, getMailer } from '@shared/infrastructure/mail'

import type { UserDeps } from './application/userUseCases'
import { createDrizzleUserRepository } from './infrastructure/drizzleUserRepository'
import { createInvitationSender } from './infrastructure/invitationEmail'

export const getUserDeps = (): UserDeps => ({
  users: createDrizzleUserRepository(getDatabase()),
  access: {
    issueInvitation: issueInvitationToken,
    revokeSessions: revokeUserSessions,
  },
  invitations: createInvitationSender(
    createTemplateMailer(getMailer, () => readAppEnv().publicUrl),
  ),
  invitationUrl: buildInvitationUrl,
})
