'use client'

import type { ReactNode } from 'react'

import { Button } from '../../atoms/button'
import { Alert } from '../../molecules/alert'
import { SubmitButton } from '../../molecules/submit-button'
import { Dialog, type DialogTone } from './Dialog'

type ConfirmDialogProps = {
  readonly open: boolean
  readonly onClose: () => void
  readonly title: ReactNode
  /** What happens if they confirm; hidden inputs for the action go here too. */
  readonly children: ReactNode
  readonly action: (formData: FormData) => void | Promise<void>
  readonly confirmLabel: string
  readonly pendingLabel: string
  readonly cancelLabel?: string
  readonly tone?: DialogTone
  /** Shown inside the dialog when the action fails. */
  readonly problem?: string | undefined
}

/** Asks before an action, and runs it as a form action with a pending state. */
export const ConfirmDialog = ({
  open,
  onClose,
  title,
  children,
  action,
  confirmLabel,
  pendingLabel,
  cancelLabel = 'Cancelar',
  tone = 'danger',
  problem,
}: ConfirmDialogProps) => (
  <Dialog
    open={open}
    onClose={onClose}
    title={title}
    tone={tone}
    size="sm"
    action={action}
    footer={
      <>
        <Button type="button" variant="secondary" onClick={onClose}>
          {cancelLabel}
        </Button>
        <SubmitButton
          variant={tone === 'danger' ? 'danger' : 'primary'}
          pendingLabel={pendingLabel}
        >
          {confirmLabel}
        </SubmitButton>
      </>
    }
  >
    {children}
    {problem ? <Alert tone="error">{problem}</Alert> : null}
  </Dialog>
)
