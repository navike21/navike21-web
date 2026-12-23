import 'server-only'
import { systemClock } from '@shared/domain'
import { readAppEnv, readSessionEnv } from '@shared/infrastructure/config'
import { getDatabase } from '@shared/infrastructure/database'
import { createTemplateMailer, getMailer } from '@shared/infrastructure/mail'
import {
  generateToken,
  hashToken,
  hashWithSecret,
} from '@shared/infrastructure/security'

import {
  issueAccountToken,
  revokeSessions,
  type AuthDeps,
  type IssuedSession,
} from './application/authUseCases'
import {
  createDrizzleAccountTokenRepository,
  createDrizzleCredentialsRepository,
  createDrizzleSessionRepository,
  createDrizzleSignInAttemptRepository,
} from './infrastructure/drizzleAuthRepositories'
import { createEmailChangeSender } from './infrastructure/emailChangeEmails'
import { createPasswordChangedSender } from './infrastructure/passwordChangedEmail'
import { createPasswordResetSender } from './infrastructure/passwordResetEmail'
import { hashPassword, verifyPassword } from './infrastructure/scrypt'

export const ADMIN_ROUTES = {
  signIn: '/admin/iniciar-sesion',
  newPassword: '/admin/nueva-contrasena',
  invitation: '/admin/invitacion',
  recoverPassword: '/admin/recuperar-contrasena',
  confirmEmail: '/admin/confirmar-correo',
  account: '/admin/mi-cuenta',
} as const

/** The token goes in the path: query strings can be dropped by mail apps and login redirects. */
const buildUrl = (path: string, token: string): URL =>
  new URL(`${path}/${encodeURIComponent(token)}`, readAppEnv().appUrl)

/** Images and the footer link use the public site: previews sit behind a Vercel login. */
const getPublicUrl = (): URL => readAppEnv().publicUrl

export const getAuthDeps = (): AuthDeps => {
  const db = getDatabase()
  const mailer = createTemplateMailer(getMailer, getPublicUrl)
  return {
    credentials: createDrizzleCredentialsRepository(db),
    hasher: { hash: hashPassword, verify: verifyPassword },
    sessions: createDrizzleSessionRepository(db),
    attempts: createDrizzleSignInAttemptRepository(db),
    accountTokens: createDrizzleAccountTokenRepository(db),
    tokens: { generate: generateToken, hash: hashToken },
    resetEmails: createPasswordResetSender(mailer),
    changedEmails: createPasswordChangedSender(
      mailer,
      () => new URL(ADMIN_ROUTES.recoverPassword, readAppEnv().appUrl),
    ),
    emailChanges: createEmailChangeSender(mailer),
    resetUrl: (token) => buildUrl(ADMIN_ROUTES.newPassword, token),
    confirmEmailUrl: (token) => buildUrl(ADMIN_ROUTES.confirmEmail, token),
    clock: systemClock,
  }
}

export const hashClientIp = (ip: string): string =>
  hashWithSecret(ip, readSessionEnv().SESSION_SECRET)

export const issueInvitationToken = (userId: string): Promise<IssuedSession> =>
  issueAccountToken(getAuthDeps(), userId, 'invitation')

export const buildInvitationUrl = (token: string): URL =>
  buildUrl(ADMIN_ROUTES.invitation, token)

export const revokeUserSessions = (userId: string): Promise<void> =>
  revokeSessions(getAuthDeps(), userId)
