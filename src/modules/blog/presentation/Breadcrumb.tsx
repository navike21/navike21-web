import { cx } from '@shared/ui'
import Link from 'next/link'

export type Crumb = {
  readonly name: string
  /** Where it leads; the page itself has none. */
  readonly href?: '/blog' | `/blog/${string}`
}

/**
 * Where a page sits in the blog: Blog / category / entry. Every step but
 * the last is a link. An entry's title is cut to one line, and on phones
 * only the way back (Blog / category) shows.
 */
export const Breadcrumb = ({
  crumbs,
  className,
}: {
  readonly crumbs: readonly Crumb[]
  readonly className?: string
}) => (
  <nav aria-label="Ruta" className={cx('font-mono text-label', className)}>
    <ol className="flex min-w-0 items-center">
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1
        const hideOnPhone = last && index > 1
        return (
          <li
            key={crumb.name}
            className={cx(
              'flex min-w-0 items-center',
              hideOnPhone && 'max-md:hidden',
            )}
          >
            {index > 0 ? (
              <span aria-hidden="true" className="px-2 text-content-tertiary">
                /
              </span>
            ) : null}
            {crumb.href && !last ? (
              <Link
                href={crumb.href}
                className="whitespace-nowrap text-content-tertiary transition-colors hover:text-content-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
              >
                {crumb.name}
              </Link>
            ) : (
              <span
                aria-current="page"
                className="max-w-105 truncate text-content-secondary"
              >
                {crumb.name}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  </nav>
)
