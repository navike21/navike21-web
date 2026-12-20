'use client'

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useEffect,
  useId,
  useRef,
} from 'react'

import { cx } from '../../lib/cx'
import { CheckIcon } from '../icon'

type CheckboxProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children' | 'ref'
> & {
  /** Visible text; leave out and pass aria-label when it stands alone. */
  readonly children?: ReactNode
  /** Mixed state, for "select all" over a partly checked list. */
  readonly indeterminate?: boolean
}

/*
 * A real <input type="checkbox">, so forms, labels and the keyboard work as
 * usual. The box is drawn by the input itself and the marks sit on top of it;
 * every state stays inside the 18 px box.
 */
const BOX_CLASSES = [
  'peer size-[18px] shrink-0 cursor-pointer appearance-none rounded-[6px] border-[1.5px] border-line-strong bg-surface-field',
  'transition duration-(--duration-base) ease-out-soft',
  'not-disabled:hover:border-content-tertiary not-disabled:hover:bg-surface-field-hover',
  'checked:border-transparent checked:bg-gradient-button checked:inset-shadow-highlight indeterminate:border-transparent indeterminate:bg-gradient-button indeterminate:inset-shadow-highlight',
  'not-disabled:checked:hover:border-white/30 not-disabled:checked:hover:brightness-115 not-disabled:indeterminate:hover:border-white/30',
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300 checked:focus-visible:inset-shadow-[0_0_0_3px_var(--color-night-950)]',
  'disabled:cursor-not-allowed disabled:opacity-40',
  'motion-reduce:transition-colors',
].join(' ')

const MARK_CLASSES =
  'pointer-events-none absolute inset-0 m-auto text-white opacity-0 transition duration-(--duration-fast) peer-disabled:text-white/40'

export const Checkbox = ({
  children,
  indeterminate = false,
  className,
  id,
  ...props
}: CheckboxProps) => {
  const fallbackId = useId()
  const inputId = id ?? fallbackId
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <span
      className={cx(
        'group inline-flex items-center gap-2.5 text-admin-body text-content-primary has-disabled:text-content-primary/40',
        className,
      )}
    >
      <span className="relative inline-flex">
        <input
          ref={inputRef}
          id={inputId}
          type="checkbox"
          className={BOX_CLASSES}
          {...props}
        />
        <CheckIcon
          width={14}
          height={14}
          strokeWidth={2.5}
          className={cx(
            MARK_CLASSES,
            'peer-checked:opacity-100 peer-indeterminate:opacity-0',
          )}
        />
        <span
          className={cx(
            MARK_CLASSES,
            'h-0.5 w-2 rounded-full bg-current peer-indeterminate:opacity-100',
          )}
        />
      </span>
      {children ? (
        <label
          htmlFor={inputId}
          className="cursor-pointer group-has-disabled:cursor-not-allowed"
        >
          {children}
        </label>
      ) : null}
    </span>
  )
}
