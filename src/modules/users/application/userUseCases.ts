import {
  canManageUsers,
  normalizeEmail,
  type User,
  type UserRole,
} from '@modules/auth'
import { err, ok, type Result } from '@shared/domain'

import type { UserError } from '../domain/userErrors'
import type {
  AccountAccess,
  InvitationSender,
  UserRepository,
} from '../domain/userPorts'
import { checkDeactivation, checkRoleChange } from '../domain/userRules'

export type UserDeps = {
  readonly users: UserRepository
  readonly access: AccountAccess
  readonly invitations: InvitationSender
  readonly invitationUrl: (token: string) => URL
}

type ActorInput = { readonly actor: User }
type TargetInput = ActorInput & { readonly userId: string }

const loadTarget = async (
  deps: Pick<UserDeps, 'users'>,
  { actor, userId }: TargetInput,
): Promise<Result<User, UserError>> => {
  if (!canManageUsers(actor.role)) return err({ code: 'FORBIDDEN' })
  const target = await deps.users.findById(userId)
  return target ? ok(target) : err({ code: 'USER_NOT_FOUND' })
}

const sendInvitation = async (
  deps: UserDeps,
  actor: User,
  invited: User,
): Promise<Result<User, UserError>> => {
  const invitation = await deps.access.issueInvitation(invited.id)
  const sent = await deps.invitations.send({
    to: invited.email,
    name: invited.name,
    invitedBy: actor.name,
    role: invited.role,
    link: deps.invitationUrl(invitation.token),
    expiresAt: invitation.expiresAt,
  })
  return sent ? ok(invited) : err({ code: 'INVITATION_NOT_SENT' })
}

export const listUsers = async (
  deps: Pick<UserDeps, 'users'>,
  { actor }: ActorInput,
): Promise<Result<readonly User[], UserError>> => {
  if (!canManageUsers(actor.role)) return err({ code: 'FORBIDDEN' })
  return ok(await deps.users.list())
}

export type InviteUserInput = ActorInput & {
  readonly email: string
  readonly name: string
  readonly role: UserRole
}

export const inviteUser = async (
  deps: UserDeps,
  { actor, email, name, role }: InviteUserInput,
): Promise<Result<User, UserError>> => {
  if (!canManageUsers(actor.role)) return err({ code: 'FORBIDDEN' })
  const normalizedEmail = normalizeEmail(email)
  if (await deps.users.findByEmail(normalizedEmail)) {
    return err({ code: 'EMAIL_TAKEN' })
  }
  const invited = await deps.users.createInvited({
    email: normalizedEmail,
    name: name.trim(),
    role,
  })
  return sendInvitation(deps, actor, invited)
}

export const resendInvitation = async (
  deps: UserDeps,
  input: TargetInput,
): Promise<Result<User, UserError>> => {
  const target = await loadTarget(deps, input)
  if (!target.ok) return target
  if (target.value.status !== 'invited') return err({ code: 'NOT_INVITED' })
  return sendInvitation(deps, input.actor, target.value)
}

export const changeUserRole = async (
  deps: Pick<UserDeps, 'users'>,
  input: TargetInput & { readonly role: UserRole },
): Promise<Result<void, UserError>> => {
  const target = await loadTarget(deps, input)
  if (!target.ok) return target
  const check = checkRoleChange(
    {
      actor: input.actor,
      target: target.value,
      activeAdminCount: await deps.users.countActiveAdmins(),
    },
    input.role,
  )
  if (!check.ok) return check
  await deps.users.updateRole(target.value.id, input.role)
  return ok(undefined)
}

export const deactivateUser = async (
  deps: Pick<UserDeps, 'users' | 'access'>,
  input: TargetInput,
): Promise<Result<void, UserError>> => {
  const target = await loadTarget(deps, input)
  if (!target.ok) return target
  const check = checkDeactivation({
    actor: input.actor,
    target: target.value,
    activeAdminCount: await deps.users.countActiveAdmins(),
  })
  if (!check.ok) return check
  await deps.users.updateStatus(target.value.id, 'inactive')
  await deps.access.revokeSessions(target.value.id)
  return ok(undefined)
}

export const reactivateUser = async (
  deps: Pick<UserDeps, 'users'>,
  input: TargetInput,
): Promise<Result<void, UserError>> => {
  const target = await loadTarget(deps, input)
  if (!target.ok) return target
  if (target.value.status === 'inactive') {
    await deps.users.updateStatus(target.value.id, 'active')
  }
  return ok(undefined)
}
