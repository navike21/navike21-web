import type { ReactNode } from 'react'

import { InfoIcon } from '../../atoms/icon'

export type AlertTone = 'info' | 'success' | 'warning' | 'error'

const TONE_CLASSES: Record<AlertTone, string> = {
  info: 'bg-status-info-soft text-content-secondary',
  success: 'bg-status-success-soft text-status-success',
  warning: 'bg-status-warning-soft text-status-warning',
  error: 'bg-status-error-soft text-status-error',
}

type AlertProps = {
  readonly tone?: AlertTone
  readonly children: ReactNode
}

export const Alert = ({ tone = 'info', children }: AlertProps) => (
  <div
    role={tone === 'error' ? 'alert' : 'status'}
    className={`flex items-start gap-3 rounded-field px-4 py-3 text-admin-small ${TONE_CLASSES[tone]}`}
  >
    <InfoIcon className="mt-0.5 shrink-0" width={16} height={16} />
    <div>{children}</div>
  </div>
)
