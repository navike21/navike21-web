import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cx } from '../../lib/cx'

export type IconButtonVariant = 'ghost' | 'overlay' | 'danger'
export type IconButtonSize = 'sm' | 'md' | 'lg'

type IconButtonProps = Omit<
  ComponentPropsWithRef<'button'>,
  'aria-label' | 'children'
> & {
  /** Accessible name; an icon alone says nothing to a screen reader. */
  readonly label: string
  readonly children: ReactNode
  readonly variant?: IconButtonVariant
  readonly size?: IconButtonSize
}

const BASE_CLASSES = [
  'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-control',
  'transition duration-(--duration-base) ease-out-soft',
  'not-disabled:active:scale-[0.94] not-disabled:active:duration-(--duration-fast)',
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300',
  'disabled:cursor-not-allowed disabled:opacity-30',
  'motion-reduce:transform-none motion-reduce:transition-colors',
].join(' ')

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  ghost:
    'text-content-secondary not-disabled:hover:bg-state-hover not-disabled:hover:text-content-primary not-disabled:active:bg-state-pressed',
  overlay:
    'bg-surface-overlay text-content-primary backdrop-blur-sm not-disabled:hover:bg-surface-elevated not-disabled:active:bg-surface-field',
  danger:
    'text-status-error not-disabled:hover:bg-status-error-soft not-disabled:active:bg-status-error/22',
}

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: 'size-7',
  md: 'size-8',
  lg: 'size-9',
}

export const IconButton = ({
  label,
  variant = 'ghost',
  size = 'md',
  type = 'button',
  className,
  ...props
}: IconButtonProps) => (
  <button
    type={type}
    aria-label={label}
    title={props.title ?? label}
    className={cx(
      BASE_CLASSES,
      VARIANT_CLASSES[variant],
      SIZE_CLASSES[size],
      className,
    )}
    {...props}
  />
)
