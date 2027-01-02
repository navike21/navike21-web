'use client'

import {
  Button,
  type ButtonVariant,
  ConfirmDialog,
  type FormState,
  IDLE_FORM_STATE,
  toast,
} from '@shared/ui'
import { useActionState, useState } from 'react'

type ConfirmActionButtonProps = {
  readonly id?: string
  readonly action: (
    previous: FormState,
    formData: FormData,
  ) => Promise<FormState>
  readonly label: string
  readonly title: string
  readonly detail: string
  readonly confirmLabel: string
  readonly pendingLabel: string
  readonly variant?: ButtonVariant
  readonly danger?: boolean
}

/** A button that asks first and runs a server action from the dialog. */
export const ConfirmActionButton = ({
  id,
  action,
  label,
  title,
  detail,
  confirmLabel,
  pendingLabel,
  variant = 'ghost',
  danger = false,
}: ConfirmActionButtonProps) => {
  const [isConfirming, setIsConfirming] = useState(false)
  const [state, runAction] = useActionState(
    async (previous: FormState, formData: FormData): Promise<FormState> => {
      const next = await action(previous, formData)
      if (next.status === 'success') {
        if (next.message) toast.success(next.message)
        setIsConfirming(false)
      }
      return next
    },
    IDLE_FORM_STATE,
  )
  return (
    <>
      <Button variant={variant} size="sm" onClick={() => setIsConfirming(true)}>
        {label}
      </Button>
      <ConfirmDialog
        open={isConfirming}
        onClose={() => setIsConfirming(false)}
        title={title}
        action={runAction}
        confirmLabel={confirmLabel}
        pendingLabel={pendingLabel}
        {...(danger ? { tone: 'danger' as const } : {})}
        problem={state.status === 'error' ? state.message : undefined}
      >
        {id ? <input type="hidden" name="id" value={id} /> : null}
        <p>{detail}</p>
      </ConfirmDialog>
    </>
  )
}
