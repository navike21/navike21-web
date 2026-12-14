import type { User, UserRole } from '@modules/auth'
import { err, ok, type Result } from '@shared/domain'

import type { UserError } from './userErrors'

type ChangeCheck = {
  readonly actor: User
  readonly target: User
  readonly activeAdminCount: number
}

const isLastActiveAdmin = (target: User, activeAdminCount: number): boolean =>
  target.role === 'admin' && target.status === 'active' && activeAdminCount <= 1

export const checkRoleChange = (
  { actor, target, activeAdminCount }: ChangeCheck,
  nextRole: UserRole,
): Result<void, UserError> => {
  if (actor.id === target.id) return err({ code: 'CANNOT_CHANGE_OWN_ROLE' })
  if (nextRole === 'editor' && isLastActiveAdmin(target, activeAdminCount)) {
    return err({ code: 'LAST_ADMIN' })
  }
  return ok(undefined)
}

export const checkDeactivation = ({
  actor,
  target,
  activeAdminCount,
}: ChangeCheck): Result<void, UserError> => {
  if (actor.id === target.id) return err({ code: 'CANNOT_DEACTIVATE_SELF' })
  if (isLastActiveAdmin(target, activeAdminCount)) {
    return err({ code: 'LAST_ADMIN' })
  }
  return ok(undefined)
}
