'use client'

import type { ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

import { Button, type ButtonSize, type ButtonVariant } from '../../atoms/button'

type SubmitButtonProps = {
  readonly children: ReactNode
  readonly pendingLabel: string
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
  readonly icon?: ReactNode
  readonly className?: string
}

export const SubmitButton = ({ pendingLabel, ...props }: SubmitButtonProps) => {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      loading={pending}
      loadingLabel={pendingLabel}
      {...props}
    />
  )
}
