export type StatusTone = 'success' | 'warning' | 'error' | 'neutral'

const TONE_CLASSES: Record<StatusTone, string> = {
  success: 'bg-status-success-soft text-status-success',
  warning: 'bg-status-warning-soft text-status-warning',
  error: 'bg-status-error-soft text-status-error',
  neutral: 'bg-surface-elevated text-content-secondary',
}

type StatusChipProps = {
  readonly tone: StatusTone
  readonly label: string
}

export const StatusChip = ({ tone, label }: StatusChipProps) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-admin-small ${TONE_CLASSES[tone]}`}
  >
    <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
    {label}
  </span>
)
