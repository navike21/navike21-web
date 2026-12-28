/**
 * What the visitor wrote in Conversemos, kept for one page reload. When the
 * site is deployed while the page is open, the old page's Server Action no
 * longer exists and sending fails; the form saves the draft, reloads onto the
 * new version and fills itself back in.
 */
export type ContactDraft = {
  readonly name: string
  readonly contact: string
  /** The answers of "¿Qué necesitas?", joined with commas. */
  readonly service: string
  readonly body: string
}

const DRAFT_KEY = 'navike21:conversemos:borrador'
const RELOADED_KEY = 'navike21:conversemos:recargado'
/** A second failure this soon after reloading is not a new deployment. */
const RELOAD_WINDOW_MS = 60_000

/** The part of sessionStorage the draft uses. */
export type DraftStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const text = (formData: FormData, name: string): string => {
  const value = formData.get(name)
  return typeof value === 'string' ? value : ''
}

const isDraft = (value: unknown): value is ContactDraft =>
  typeof value === 'object' &&
  value !== null &&
  ['name', 'contact', 'service', 'body'].every(
    (key) => typeof Reflect.get(value, key) === 'string',
  )

/**
 * Saves the draft so the form can reload onto the new version, unless it
 * already reloaded a moment ago. Returns whether a reload should follow.
 */
export const saveDraftForReload = (
  formData: FormData,
  storage: DraftStorage,
  now: number = Date.now(),
): boolean => {
  try {
    const reloadedAt = Number(storage.getItem(RELOADED_KEY) ?? 0)
    if (now - reloadedAt < RELOAD_WINDOW_MS) return false
    const draft: ContactDraft = {
      name: text(formData, 'name'),
      contact: text(formData, 'contact'),
      service: formData
        .getAll('service')
        .filter((value) => typeof value === 'string')
        .join(','),
      body: text(formData, 'body'),
    }
    storage.setItem(DRAFT_KEY, JSON.stringify(draft))
    storage.setItem(RELOADED_KEY, String(now))
    return true
  } catch {
    // Storage can be full or blocked: there is nothing to restore then.
    return false
  }
}

/** The saved draft, once: reading it removes it. */
export const takeDraft = (storage: DraftStorage): ContactDraft | null => {
  try {
    const saved = storage.getItem(DRAFT_KEY)
    if (saved === null) return null
    storage.removeItem(DRAFT_KEY)
    const draft: unknown = JSON.parse(saved)
    return isDraft(draft) ? draft : null
  } catch {
    return null
  }
}
