import type { ReactNode } from 'react'

type FieldProps = {
  readonly id: string
  readonly label: string
  readonly error?: string | undefined
  readonly hint?: string | undefined
  readonly children: ReactNode
}

export const Field = ({ id, label, error, hint, children }: FieldProps) => (
  <div className="flex flex-col gap-2">
    <label
      htmlFor={id}
      className="font-mono text-admin-label text-content-secondary uppercase"
    >
      {label}
    </label>
    {children}
    {error ? (
      <p id={`${id}-error`} className="text-admin-small text-status-error">
        {error}
      </p>
    ) : null}
    {hint && !error ? (
      <p id={`${id}-hint`} className="text-admin-small text-content-tertiary">
        {hint}
      </p>
    ) : null}
  </div>
)

export const inputClassName =
  'h-11 w-full rounded-field border border-line-subtle bg-surface-field px-4 text-admin-body text-content-primary placeholder:text-content-tertiary focus:border-line-focus focus:outline-none aria-invalid:border-status-error'

export const describedBy = (
  id: string,
  error: string | undefined,
): string | undefined => (error ? `${id}-error` : undefined)
