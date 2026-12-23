'use client'

import type { ComponentPropsWithRef, MouseEvent } from 'react'

import { cx } from '../../lib/cx'

type SwitchProps = Omit<
  ComponentPropsWithRef<'button'>,
  'role' | 'aria-checked' | 'children'
> & {
  readonly checked: boolean
  /** Leave out when the switch submits a form (type="submit"). */
  readonly onCheckedChange?: (checked: boolean) => void
}

/*
 * Track and knob only: the label lives next to it (aria-label or
 * aria-labelledby). Hover, focus and disabled stay inside the track.
 */
const TRACK_CLASSES = [
  'group relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border',
  'transition duration-(--duration-base) ease-out-soft',
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300 focus-visible:inset-shadow-[0_0_0_4px_var(--color-night-950)]',
  'disabled:cursor-not-allowed disabled:opacity-40',
  'aria-checked:border-transparent aria-checked:bg-gradient-button aria-checked:inset-shadow-highlight',
  'not-aria-checked:border-line-base not-aria-checked:bg-surface-elevated',
  'not-disabled:hover:not-aria-checked:border-line-strong not-disabled:hover:aria-checked:border-white/30 not-disabled:hover:aria-checked:brightness-115',
  'motion-reduce:transition-colors',
].join(' ')

const KNOB_CLASSES = [
  'pointer-events-none absolute left-[3px] size-4 rounded-full shadow-[0_1px_2px_rgb(5_8_20/0.35)]',
  'transition duration-(--duration-base) ease-out-soft',
  'bg-white/75 group-aria-checked:translate-x-5 group-aria-checked:bg-white group-not-disabled:group-hover:bg-white',
  'group-not-disabled:group-active:w-5 group-not-disabled:group-active:group-aria-checked:translate-x-4',
  'motion-reduce:transition-none',
].join(' ')

export const Switch = ({
  checked,
  onCheckedChange,
  onClick,
  type = 'button',
  className,
  ...props
}: SwitchProps) => {
  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (!event.defaultPrevented) onCheckedChange?.(!checked)
  }

  return (
    <button
      type={type}
      role="switch"
      aria-checked={checked}
      onClick={toggle}
      className={cx(TRACK_CLASSES, className)}
      {...props}
    >
      <span className={KNOB_CLASSES} />
    </button>
  )
}
