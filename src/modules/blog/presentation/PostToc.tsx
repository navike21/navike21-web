'use client'

import { cx } from '@shared/ui'
import { useEffect, useState } from 'react'

export type TocEntry = { readonly id: string; readonly heading: string }

/** The part of the page that is being read: the last heading past the top third. */
const READING_LINE = '0px 0px -66% 0px'

/**
 * "En esta guía": the entry's parts, numbered, as links. The one being
 * read is marked as the page scrolls.
 */
export const PostToc = ({
  entries,
}: {
  readonly entries: readonly TocEntry[]
}) => {
  const [active, setActive] = useState(entries[0]?.id)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (seen) => {
        const passing = seen.filter((entry) => entry.isIntersecting)
        const last = passing.at(-1)
        if (last) setActive(last.target.id)
      },
      { rootMargin: READING_LINE },
    )
    for (const { id } of entries) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [entries])

  return (
    <nav aria-labelledby="en-esta-guia" className="flex flex-col gap-4">
      <p
        id="en-esta-guia"
        className="font-mono text-label text-content-tertiary uppercase"
      >
        En esta guía
      </p>
      <ol className="flex flex-col border-l border-line-base">
        {entries.map((entry, index) => {
          const current = entry.id === active
          return (
            <li key={entry.id}>
              <a
                href={`#${entry.id}`}
                aria-current={current ? 'location' : undefined}
                className={cx(
                  '-ml-px flex gap-3 border-l-2 py-2 pl-4 text-note transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300',
                  current
                    ? 'border-cyan-300 text-content-primary'
                    : 'border-transparent text-content-tertiary hover:text-content-primary',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cx(
                    'font-mono tabular-nums',
                    current && 'text-cyan-300',
                  )}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                {entry.heading}
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
