'use client'

import { useActionState, useState } from 'react'

import { Button } from '../../atoms/button'
import { TrashIcon } from '../../atoms/icon'
import { IDLE_FORM_STATE, type FormState } from '../../lib'
import { toast } from '../toaster'
import { ConfirmDialog } from './ConfirmDialog'

type DeleteButtonProps = {
  /** Sent to the action as the hidden field "id". */
  readonly id: string
  readonly action: (
    previous: FormState,
    formData: FormData,
  ) => Promise<FormState>
  /** Question of the confirmation, as in "¿Borrar el mensaje de Ana?". */
  readonly title: string
  readonly detail: string
  readonly label?: string
  /** Name for screen readers when the visible label is not enough. */
  readonly accessibleLabel?: string
}

/** A delete button that asks first and runs the action from the dialog. */
export const DeleteButton = ({
  id,
  action,
  title,
  detail,
  label = 'Borrar',
  accessibleLabel,
}: DeleteButtonProps) => {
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
      <Button
        variant="ghost"
        icon={<TrashIcon width={16} height={16} />}
        aria-label={accessibleLabel}
        onClick={() => setIsConfirming(true)}
      >
        {label}
      </Button>
      <ConfirmDialog
        open={isConfirming}
        onClose={() => setIsConfirming(false)}
        title={title}
        action={runAction}
        confirmLabel="Sí, borrar"
        pendingLabel="Borrando…"
        problem={state.status === 'error' ? state.message : undefined}
      >
        <input type="hidden" name="id" value={id} />
        <p>{detail}</p>
      </ConfirmDialog>
    </>
  )
}
