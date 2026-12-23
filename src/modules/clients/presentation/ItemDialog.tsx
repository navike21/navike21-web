'use client'

import {
  Alert,
  Button,
  ConfirmDialog,
  Dialog,
  type FormState,
  IDLE_FORM_STATE,
  SubmitButton,
  toast,
  TrashIcon,
} from '@shared/ui'
import { type ReactNode, useActionState, useEffect, useState } from 'react'

type FormAction = (
  previous: FormState,
  formData: FormData,
) => Promise<FormState>

type ItemDialogProps = {
  readonly title: string
  /** Null when adding a new item: then there is nothing to delete. */
  readonly itemId: string | null
  readonly save: FormAction
  readonly remove: FormAction
  /** Question of the delete confirmation, as in "¿Eliminar RK Power?". */
  readonly removeTitle: string
  readonly removeDetail: string
  readonly onClose: () => void
  readonly children: (errors: Readonly<Record<string, string>>) => ReactNode
}

const useDoneEffect = (state: FormState, onDone: () => void) => {
  useEffect(() => {
    if (state.status !== 'success') return
    if (state.message) toast.success(state.message)
    onDone()
  }, [state, onDone])
}

/** Add or edit form in a modal, with its delete confirmation. */
export const ItemDialog = ({
  title,
  itemId,
  save,
  remove,
  removeTitle,
  removeDetail,
  onClose,
  children,
}: ItemDialogProps) => {
  const [state, saveAction] = useActionState(save, IDLE_FORM_STATE)
  const [removeState, removeAction] = useActionState(remove, IDLE_FORM_STATE)
  const [isConfirming, setIsConfirming] = useState(false)
  useDoneEffect(state, onClose)
  useDoneEffect(removeState, onClose)
  const problem =
    state.status === 'error' && !state.fieldErrors ? state.message : undefined

  return (
    <>
      <Dialog
        open
        onClose={onClose}
        title={title}
        action={saveAction}
        footer={
          <>
            {itemId ? (
              <Button
                variant="ghost"
                icon={<TrashIcon width={16} height={16} />}
                className="mr-auto"
                onClick={() => setIsConfirming(true)}
              >
                Eliminar
              </Button>
            ) : null}
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <SubmitButton pendingLabel="Guardando…">Guardar</SubmitButton>
          </>
        }
      >
        <input type="hidden" name="id" value={itemId ?? ''} />
        {problem ? <Alert tone="error">{problem}</Alert> : null}
        {children(state.fieldErrors ?? {})}
      </Dialog>
      {itemId ? (
        <ConfirmDialog
          open={isConfirming}
          onClose={() => setIsConfirming(false)}
          title={removeTitle}
          action={removeAction}
          confirmLabel="Sí, eliminar"
          pendingLabel="Eliminando…"
          problem={
            removeState.status === 'error' ? removeState.message : undefined
          }
        >
          <input type="hidden" name="id" value={itemId} />
          <p>{removeDetail}</p>
        </ConfirmDialog>
      ) : null}
    </>
  )
}
