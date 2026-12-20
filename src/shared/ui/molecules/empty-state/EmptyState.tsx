import type { ReactNode } from 'react'

type EmptyStateProps = {
  /** 32 px icon, drawn in cyan inside the rounded box. */
  readonly icon: ReactNode
  readonly title: string
  readonly description: string
  /** Buttons or links under the text. */
  readonly actions?: ReactNode
}

/** Centered message of the admin: empty lists, no permission, not found. */
export const EmptyState = ({
  icon,
  title,
  description,
  actions,
}: EmptyStateProps) => (
  <div className="flex flex-col items-center gap-4 pt-30 text-center">
    <span className="flex size-18 items-center justify-center rounded-[20px] border border-line-focus bg-surface-selection text-cyan-300">
      {icon}
    </span>
    <h2 className="font-display text-[18px] leading-[1.3] font-semibold tracking-[-0.005em]">
      {title}
    </h2>
    <p className="max-w-110 text-admin-body text-content-secondary">
      {description}
    </p>
    {actions ? <div className="flex gap-3">{actions}</div> : null}
  </div>
)
