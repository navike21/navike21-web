'use client'

import {
  Button,
  cardClassName,
  ConfirmDialog,
  type FormState,
  IDLE_FORM_STATE,
  toast,
} from '@shared/ui'
import { useActionState, useState } from 'react'

import { sendLaunchNoticeAction } from './launchNoticeActions'
import { launchNoticeProgress } from './launchNoticeLabels'

type LaunchNoticeCardProps = {
  readonly total: number
  readonly sent: number
  /** False until Friday, January 1, 2027 at 00:00 in Lima. */
  readonly launched: boolean
}

/** Sends the one email the waitlist was promised on launch day. */
export const LaunchNoticeCard = ({
  total,
  sent,
  launched,
}: LaunchNoticeCardProps) => {
  const [isConfirming, setIsConfirming] = useState(false)
  const [state, action] = useActionState(
    async (previous: FormState, formData: FormData) => {
      const next = await sendLaunchNoticeAction(previous, formData)
      if (next.status === 'success') {
        setIsConfirming(false)
        toast.success(next.message ?? 'Aviso enviado.')
      }
      return next
    },
    IDLE_FORM_STATE,
  )
  const pending = total - sent
  const problem = state.status === 'error' ? state.message : undefined

  return (
    <section className={cardClassName} aria-labelledby="launch-notice-title">
      <div className="flex flex-col gap-1">
        <h2
          id="launch-notice-title"
          className="text-admin-body font-medium text-content-primary"
        >
          Aviso de apertura
        </h2>
        <p className="text-admin-small text-content-secondary">
          El único correo que prometimos a la lista de espera. Sale uno por
          persona, sin copias, por el SMTP del sitio.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-admin-small text-content-tertiary">
          {launched
            ? launchNoticeProgress(total, sent)
            : 'Sale solo el viernes 1 de enero a las 9:00 (hora de Lima). Este botón queda de respaldo desde las 00:00.'}
        </p>
        <Button
          disabled={!launched || pending === 0}
          onClick={() => setIsConfirming(true)}
        >
          Enviar aviso
        </Button>
      </div>
      <ConfirmDialog
        open={isConfirming}
        onClose={() => setIsConfirming(false)}
        title="¿Enviar el aviso de apertura?"
        action={action}
        confirmLabel="Sí, enviar"
        pendingLabel="Enviando…"
        tone="danger"
        problem={problem}
      >
        <p>
          {`Falta enviarlo a ${pending} ${pending === 1 ? 'persona' : 'personas'}. Cada clic envía hasta 25 correos; un correo enviado no se puede recuperar.`}
        </p>
      </ConfirmDialog>
    </section>
  )
}
