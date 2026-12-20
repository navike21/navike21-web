export type ToastTone = 'success' | 'error' | 'warning' | 'info'

export type Toast = {
  readonly id: number
  readonly tone: ToastTone
  readonly title: string
  readonly description?: string
}

type ToastOptions = { readonly description?: string }
type Listener = () => void

/*
 * A tiny external store read with useSyncExternalStore: any client code can
 * raise a toast without a provider, and no state library is needed for it.
 */
const MAX_VISIBLE = 4
let toasts: readonly Toast[] = []
let nextId = 1
const listeners = new Set<Listener>()

const emit = () => {
  for (const listener of listeners) listener()
}

const push = (tone: ToastTone, title: string, options: ToastOptions = {}) => {
  const id = nextId
  nextId += 1
  toasts = [...toasts, { id, tone, title, ...options }].slice(-MAX_VISIBLE)
  emit()
  return id
}

export const dismissToast = (id: number) => {
  toasts = toasts.filter((item) => item.id !== id)
  emit()
}

/** Removes every toast, for example after signing out. */
export const clearToasts = () => {
  toasts = []
  emit()
}

export const toast = {
  success: (title: string, options?: ToastOptions) =>
    push('success', title, options),
  error: (title: string, options?: ToastOptions) =>
    push('error', title, options),
  warning: (title: string, options?: ToastOptions) =>
    push('warning', title, options),
  info: (title: string, options?: ToastOptions) => push('info', title, options),
}

export const subscribeToasts = (listener: Listener) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const getToasts = () => toasts

const EMPTY: readonly Toast[] = []
export const getServerToasts = () => EMPTY

/** Success and info close on their own; errors and warnings wait for the user. */
export const closesItself = (tone: ToastTone) =>
  tone === 'success' || tone === 'info'
