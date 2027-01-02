'use client'

import { buttonStyles } from '@shared/ui'
import { useState } from 'react'

/** How long «Enlace copiado» stays, in milliseconds. */
const COPIED_MS = 2000

/**
 * Shares the entry with the phone's own menu; where there is none, copies
 * its address.
 */
export const ShareButton = ({
  title,
  path,
}: {
  readonly title: string
  /** The entry's path; the address is built from the page's own origin. */
  readonly path: string
}) => {
  const [copied, setCopied] = useState(false)

  const share = async () => {
    const url = new URL(path, globalThis.location.origin).href
    if (typeof navigator.share === 'function') {
      await navigator.share({ title, url }).catch(() => undefined)
      return
    }
    await navigator.clipboard?.writeText(url)
    setCopied(true)
    globalThis.setTimeout(() => setCopied(false), COPIED_MS)
  }

  return (
    <button
      type="button"
      onClick={() => void share()}
      className={buttonStyles({ variant: 'ghost', size: 'lg' })}
    >
      <span aria-live="polite">{copied ? 'Enlace copiado' : 'Compartir'}</span>
    </button>
  )
}
