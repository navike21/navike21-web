'use client'

import { Select } from '@shared/ui'
import { useTransition } from 'react'

import { MESSAGE_STATUSES, type MessageStatus } from '../domain/message'
import { setMessageStatusAction } from './contactActions'
import { STATUS_LABELS } from './messageLabels'

const OPTIONS = MESSAGE_STATUSES.map((status) => ({
  value: status,
  label: STATUS_LABELS[status],
}))

type MessageStatusSelectProps = {
  readonly id: string
  readonly status: MessageStatus
}

export const MessageStatusSelect = ({
  id,
  status,
}: MessageStatusSelectProps) => {
  const [pending, startTransition] = useTransition()

  const change = (next: MessageStatus) => {
    const formData = new FormData()
    formData.set('id', id)
    formData.set('status', next)
    startTransition(() => setMessageStatusAction(formData))
  }

  return (
    <Select
      id="message-status"
      aria-label="Estado del mensaje"
      options={OPTIONS}
      value={status}
      onChange={change}
      disabled={pending}
      className="w-40"
    />
  )
}
