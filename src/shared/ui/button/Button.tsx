import type { ComponentPropsWithRef } from 'react'

import {
  buttonStyles,
  type ButtonSize,
  type ButtonVariant,
} from './buttonStyles'

type ButtonProps = ComponentPropsWithRef<'button'> & {
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={[buttonStyles({ variant, size }), className]
      .filter(Boolean)
      .join(' ')}
    {...props}
  />
)
