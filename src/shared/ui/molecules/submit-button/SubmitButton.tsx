'use client'

import type { ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

import { Button, type ButtonSize, type ButtonVariant } from '../../atoms/button'

type SubmitButtonProps = {
  readonly children: ReactNode
  readonly pendingLabel: string
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
  readonly className?: string
}

export const SubmitButton = ({
  children,
  pendingLabel,
  variant,
  size,
  className,
}: SubmitButtonProps) => {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      {...(variant ? { variant } : {})}
      {...(size ? { size } : {})}
      {...(className ? { className } : {})}
    >
      {pending ? pendingLabel : children}
    </Button>
  )
}
