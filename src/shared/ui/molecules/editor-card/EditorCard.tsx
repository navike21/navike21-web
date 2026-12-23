'use client'

import { describedBy, Field, inputClassName } from '../field'

const textareaClassName =
  'w-full resize-y rounded-field border border-line-subtle bg-surface-field px-4 py-3 text-admin-body text-content-primary placeholder:text-content-tertiary focus:border-line-focus focus:outline-none aria-invalid:border-status-error'

export const cardClassName =
  'flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-panel p-6'

export const CardHeader = ({
  title,
  description,
  number,
}: {
  readonly title: string
  readonly description?: string | undefined
  /** Small mono label in front of the title, such as "01". */
  readonly number?: string | undefined
}) => (
  <div className="flex items-start gap-3">
    {number ? (
      <span className="pt-1.5 font-mono text-admin-label text-content-accent">
        {number}
      </span>
    ) : null}
    <div className="flex flex-col gap-1">
      <h2 className="font-display text-admin-section font-semibold">{title}</h2>
      {description ? (
        <p className="text-admin-small text-content-secondary">{description}</p>
      ) : null}
    </div>
  </div>
)

type TextFieldProps = {
  readonly id: string
  readonly label: string
  readonly value: string
  readonly onChange: (value: string) => void
  readonly maxLength: number
  readonly error?: string | undefined
  readonly hint?: string | undefined
  readonly placeholder?: string
  readonly disabled?: boolean
  readonly multiline?: boolean
  readonly showCount?: boolean
}

export const TextField = ({
  id,
  label,
  value,
  onChange,
  maxLength,
  error,
  hint,
  placeholder,
  disabled = false,
  multiline = false,
  showCount = false,
}: TextFieldProps) => {
  const shared = {
    id,
    value,
    maxLength,
    placeholder,
    disabled,
    'aria-invalid': Boolean(error),
    'aria-describedby': describedBy(id, error),
  }
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      {multiline ? (
        <textarea
          {...shared}
          rows={3}
          onChange={(event) => onChange(event.target.value)}
          className={textareaClassName}
        />
      ) : (
        <input
          {...shared}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClassName} disabled:opacity-60`}
        />
      )}
      {showCount ? (
        <span className="self-end text-admin-small text-content-tertiary">
          {value.length} / {maxLength}
        </span>
      ) : null}
    </Field>
  )
}
