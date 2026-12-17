import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cx } from '../../lib/cx'
import { Spinner } from '../spinner'
import {
  buttonStyles,
  type ButtonSize,
  type ButtonVariant,
} from './buttonStyles'

type ButtonProps = ComponentPropsWithRef<'button'> & {
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
  /** Shows a spinner, blocks clicks and marks the button as busy. */
  readonly loading?: boolean
  /** Text shown while loading, e.g. "Guardando…". Defaults to the children. */
  readonly loadingLabel?: ReactNode
  /** Leading icon, hidden while loading. */
  readonly icon?: ReactNode
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  loadingLabel,
  icon,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) => (
  <button
    type={type}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={cx(buttonStyles({ variant, size }), className)}
    {...props}
  >
    {loading ? <Spinner /> : icon}
    {loading && loadingLabel ? loadingLabel : children}
  </button>
)
