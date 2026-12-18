'use client'

import {
  type ReactNode,
  type SyntheticEvent,
  useEffect,
  useId,
  useRef,
} from 'react'

import { AlertTriangleIcon, CloseIcon } from '../../atoms/icon'
import { IconButton } from '../../atoms/icon-button'
import { cx } from '../../lib/cx'

export type DialogSize = 'sm' | 'md' | 'lg'
export type DialogTone = 'default' | 'danger'

type DialogProps = {
  readonly open: boolean
  /** Runs on Esc, the close button, a click on the backdrop or close(). */
  readonly onClose: () => void
  readonly title: ReactNode
  readonly children?: ReactNode
  /** Buttons, aligned to the right; a leading element can push with mr-auto. */
  readonly footer?: ReactNode
  readonly size?: DialogSize
  readonly tone?: DialogTone
  /** Wraps body and footer in a form, so a SubmitButton in the footer works. */
  readonly action?: (formData: FormData) => void | Promise<void>
}

const SIZE_CLASSES: Record<DialogSize, string> = {
  sm: 'w-[min(440px,calc(100vw-48px))]',
  md: 'w-[min(560px,calc(100vw-48px))]',
  lg: 'w-[min(960px,calc(100vw-48px))]',
}

/*
 * The native <dialog> with showModal() traps focus, makes the page behind it
 * inert and closes on Esc. The only shadow in the library lives here, under a
 * panel that floats over the backdrop.
 */
const PANEL_CLASSES = [
  'm-auto max-h-[85vh] overflow-hidden rounded-card border border-line-subtle bg-surface-panel p-0 text-content-primary shadow-modal inset-shadow-[0_1px_0_rgb(255_255_255/0.06)]',
  'open:flex open:flex-col open:animate-dialog-in backdrop:bg-surface-overlay open:backdrop:animate-fade-in',
  'motion-reduce:open:animate-none motion-reduce:open:backdrop:animate-none',
].join(' ')

const Body = ({
  children,
  footer,
}: {
  readonly children?: ReactNode
  readonly footer?: ReactNode
}) => (
  <>
    {children ? (
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pt-2 pb-6 text-admin-body text-content-secondary">
        {children}
      </div>
    ) : null}
    {footer ? (
      <footer className="flex items-center justify-end gap-3 border-t border-line-subtle bg-surface-app/40 px-6 py-4">
        {footer}
      </footer>
    ) : null}
  </>
)

// A click that lands on the <dialog> itself hit the backdrop, not the panel.
const closeOnBackdrop = (event: SyntheticEvent<HTMLDialogElement>) => {
  if (event.target === event.currentTarget) event.currentTarget.close()
}

export const Dialog = ({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  tone = 'default',
  action,
}: DialogProps) => {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const openRef = useRef(open)

  useEffect(() => {
    openRef.current = open
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // The native close event also fires when the parent sets open to false.
  const handleClose = () => {
    if (openRef.current) onClose()
  }

  return (
    // Esc already closes it from the keyboard; the click is a pointer shortcut.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={handleClose}
      onClick={closeOnBackdrop}
      className={cx(PANEL_CLASSES, SIZE_CLASSES[size])}
    >
      <header className="flex items-center gap-3 px-6 pt-5 pb-3">
        {tone === 'danger' ? (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-status-error-soft text-status-error">
            <AlertTriangleIcon />
          </span>
        ) : null}
        <h2
          id={titleId}
          className="flex-1 font-display text-admin-section font-semibold text-content-primary"
        >
          {title}
        </h2>
        <IconButton label="Cerrar" onClick={() => ref.current?.close()}>
          <CloseIcon />
        </IconButton>
      </header>
      {action ? (
        <form action={action} className="flex min-h-0 flex-1 flex-col">
          <Body footer={footer}>{children}</Body>
        </form>
      ) : (
        <Body footer={footer}>{children}</Body>
      )}
    </dialog>
  )
}
