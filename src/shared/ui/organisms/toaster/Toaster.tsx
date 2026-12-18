'use client'

import { useSyncExternalStore } from 'react'

import {
  AlertTriangleIcon,
  BellIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoIcon,
} from '../../atoms/icon'
import { IconButton } from '../../atoms/icon-button'
import {
  closesItself,
  dismissToast,
  getServerToasts,
  getToasts,
  subscribeToasts,
  type Toast,
  type ToastTone,
} from './toastStore'

const TONES: Record<
  ToastTone,
  {
    readonly icon: typeof InfoIcon
    readonly chip: string
    readonly bar: string
  }
> = {
  success: {
    icon: CheckCircleIcon,
    chip: 'bg-status-success-soft text-status-success',
    bar: 'bg-status-success',
  },
  error: {
    icon: AlertTriangleIcon,
    chip: 'bg-status-error-soft text-status-error',
    bar: 'bg-status-error',
  },
  warning: {
    icon: BellIcon,
    chip: 'bg-status-warning-soft text-status-warning',
    bar: 'bg-status-warning',
  },
  info: {
    icon: InfoIcon,
    chip: 'bg-status-info-soft text-status-info',
    bar: 'bg-status-info',
  },
}

/*
 * The 2 px bar along the bottom edge is the timer: the toast closes when its
 * animation ends, and hovering or focusing the toast pauses both.
 */
const ToastItem = ({ item }: { readonly item: Toast }) => {
  const tone = TONES[item.tone]
  const Icon = tone.icon
  return (
    <li
      data-tone={item.tone}
      className="group relative flex animate-toast-in items-start gap-3 overflow-hidden rounded-image border border-line-base bg-surface-elevated py-3.5 pr-3 pl-4 inset-shadow-[0_1px_0_rgb(255_255_255/0.06)] motion-reduce:animate-none"
    >
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-full ${tone.chip}`}
      >
        <Icon width={18} height={18} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1">
        <p className="text-admin-body font-semibold text-content-primary">
          {item.title}
        </p>
        {item.description ? (
          <p className="text-admin-small text-content-secondary">
            {item.description}
          </p>
        ) : null}
      </div>
      <IconButton
        label="Cerrar aviso"
        size="sm"
        onClick={() => dismissToast(item.id)}
      >
        <CloseIcon width={16} height={16} />
      </IconButton>
      {closesItself(item.tone) ? (
        <span
          data-testid="toast-timer"
          onAnimationEnd={() => dismissToast(item.id)}
          className={`absolute inset-x-0 bottom-0 h-0.5 origin-left animate-toast-timer opacity-80 group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:opacity-0 ${tone.bar}`}
        />
      ) : null}
    </li>
  )
}

/** Mount once per layout; raise toasts from anywhere with toast(). */
export const Toaster = () => {
  const toasts = useSyncExternalStore(
    subscribeToasts,
    getToasts,
    getServerToasts,
  )

  return (
    <section
      aria-label="Avisos"
      className="pointer-events-none fixed right-6 bottom-6 z-50 w-[min(380px,calc(100vw-48px))]"
    >
      {/* One polite live region reads each new toast once. */}
      <ol
        aria-live="polite"
        className="pointer-events-auto flex flex-col gap-3"
      >
        {toasts.map((item) => (
          <ToastItem key={item.id} item={item} />
        ))}
      </ol>
    </section>
  )
}
