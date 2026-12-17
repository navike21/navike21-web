'use client'

import type { User } from '@modules/auth'
import { IDLE_FORM_STATE, Select, SubmitButton } from '@shared/ui'
import { useActionState, useRef } from 'react'

import {
  changeUserRoleAction,
  deactivateUserAction,
  reactivateUserAction,
  resendInvitationAction,
} from './userActions'
import { ROLE_LABELS } from './userLabels'

type UserRowActionsProps = {
  readonly user: User
  readonly isCurrentUser: boolean
}

const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({
  value,
  label,
}))

export const UserRoleSelect = ({
  user,
  isCurrentUser,
}: UserRowActionsProps) => {
  const [state, formAction] = useActionState(
    changeUserRoleAction,
    IDLE_FORM_STATE,
  )
  const formRef = useRef<HTMLFormElement>(null)

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-1">
      <input type="hidden" name="userId" value={user.id} />
      <label className="sr-only" htmlFor={`role-${user.id}`}>
        Rol de {user.name}
      </label>
      <Select
        id={`role-${user.id}`}
        name="role"
        options={ROLE_OPTIONS}
        defaultValue={user.role}
        disabled={isCurrentUser}
        onChange={() => formRef.current?.requestSubmit()}
        className="w-44"
      />
      {state.status === 'error' ? (
        <p role="alert" className="text-admin-small text-status-error">
          {state.message}
        </p>
      ) : null}
    </form>
  )
}

const ACTION_BY_STATUS = {
  active: {
    action: deactivateUserAction,
    label: 'Desactivar',
    pending: 'Desactivando…',
  },
  inactive: {
    action: reactivateUserAction,
    label: 'Reactivar',
    pending: 'Reactivando…',
  },
  invited: {
    action: resendInvitationAction,
    label: 'Reenviar invitación',
    pending: 'Enviando…',
  },
} as const

export const UserStatusAction = ({
  user,
  isCurrentUser,
}: UserRowActionsProps) => {
  const config = ACTION_BY_STATUS[user.status]
  const [state, formAction] = useActionState(config.action, IDLE_FORM_STATE)

  if (isCurrentUser) return null

  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <input type="hidden" name="userId" value={user.id} />
      <SubmitButton variant="ghost" pendingLabel={config.pending}>
        {config.label}
      </SubmitButton>
      {state.message ? (
        <p
          role={state.status === 'error' ? 'alert' : 'status'}
          className={`max-w-56 text-right text-admin-small ${state.status === 'error' ? 'text-status-error' : 'text-status-success'}`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  )
}
