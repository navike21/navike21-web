'use client'

import {
  Alert,
  Button,
  cardClassName,
  CardHeader,
  ConfirmDialog,
  Field,
  type FormState,
  IDLE_FORM_STATE,
  inputClassName,
  toast,
} from '@shared/ui'
import { useActionState, useState } from 'react'

import { SITE_STATUS_MODES, type SiteStatusMode } from '../domain/siteStatus'
import { saveSiteStatusAction } from './settingsActions'
import { MODE_DESCRIPTIONS, MODE_LABELS } from './siteStatusLabels'

type SiteStatusCardProps = {
  readonly mode: SiteStatusMode
  /** datetime-local value in Lima time, or "". */
  readonly maintenanceUntil: string
  /** "Guardado por Ana el 23 dic…" or where the mode comes from today. */
  readonly source: string
  readonly isProduction: boolean
  readonly history: readonly string[]
}

const optionClassName =
  'grid cursor-pointer grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 rounded-field border border-line-subtle px-4 py-3 transition-colors hover:border-line-base has-checked:border-line-focus has-checked:bg-surface-selection'

const ModeOptions = ({
  value,
  onChange,
}: {
  readonly value: SiteStatusMode
  readonly onChange: (mode: SiteStatusMode) => void
}) => (
  <fieldset className="flex flex-col gap-3">
    <legend className="sr-only">Estado del sitio</legend>
    {SITE_STATUS_MODES.map((option) => (
      <label key={option} className={optionClassName}>
        <input
          type="radio"
          name="site-mode"
          value={option}
          checked={value === option}
          onChange={() => onChange(option)}
          className="row-span-2 mt-1 accent-cyan-400"
        />
        <span className="text-admin-body font-medium">
          {MODE_LABELS[option]}
        </span>
        <span className="text-admin-small text-content-secondary">
          {MODE_DESCRIPTIONS[option]}
        </span>
      </label>
    ))}
  </fieldset>
)

const History = ({ lines }: { readonly lines: readonly string[] }) =>
  lines.length > 0 ? (
    <div className="flex flex-col gap-2 border-t border-line-subtle pt-4">
      <h3 className="font-mono text-admin-label text-content-tertiary uppercase">
        Últimos cambios
      </h3>
      <ul className="flex flex-col gap-1 text-admin-small text-content-secondary">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  ) : null

/** Chooses what this environment's public site shows. */
export const SiteStatusCard = ({
  mode: savedMode,
  maintenanceUntil: savedUntil,
  source,
  isProduction,
  history,
}: SiteStatusCardProps) => {
  const [mode, setMode] = useState(savedMode)
  const [until, setUntil] = useState(savedUntil)
  const [isConfirming, setIsConfirming] = useState(false)
  const [state, action] = useActionState(
    async (previous: FormState, formData: FormData) => {
      const next = await saveSiteStatusAction(previous, formData)
      if (next.status === 'success') {
        setIsConfirming(false)
        toast.success(next.message ?? 'Estado guardado.')
      }
      return next
    },
    IDLE_FORM_STATE,
  )
  const problem = state.status === 'error' ? state.message : undefined
  const sentUntil = mode === 'maintenance' ? until : ''

  return (
    <section className={cardClassName}>
      <CardHeader
        title="Estado del sitio"
        description={`Hoy: ${MODE_LABELS[savedMode]}. ${source}`}
      />
      <ModeOptions value={mode} onChange={setMode} />
      {mode === 'maintenance' ? (
        <Field
          id="maintenance-until"
          label="Hora de regreso (opcional, hora de Lima)"
        >
          <input
            id="maintenance-until"
            type="datetime-local"
            value={until}
            onChange={(event) => setUntil(event.target.value)}
            className={inputClassName}
          />
        </Field>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-admin-small text-content-tertiary">
          Un cambio tarda hasta 30 segundos en verse en la web.
        </p>
        <Button
          disabled={mode === savedMode && sentUntil === savedUntil}
          onClick={() => setIsConfirming(true)}
        >
          Guardar estado
        </Button>
      </div>
      <History lines={history} />
      <ConfirmDialog
        open={isConfirming}
        onClose={() => setIsConfirming(false)}
        title={`¿Cambiar la web a ${MODE_LABELS[mode]}?`}
        action={action}
        confirmLabel="Sí, cambiar"
        pendingLabel="Guardando…"
        tone={isProduction ? 'danger' : 'default'}
        problem={problem}
      >
        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="maintenanceUntil" value={sentUntil} />
        <p>
          {isProduction
            ? 'Esto cambia lo que ve todo el público en navike21.com.'
            : 'Esto cambia solo este ambiente; producción sigue igual.'}
        </p>
        <p>{MODE_DESCRIPTIONS[mode]}</p>
      </ConfirmDialog>
      {problem && !isConfirming ? <Alert tone="error">{problem}</Alert> : null}
    </section>
  )
}
