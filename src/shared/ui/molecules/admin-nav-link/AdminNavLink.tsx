'use client'

import type { Route } from 'next'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

type AdminNavLinkProps = {
  readonly href: Route
  readonly icon: ReactNode
  readonly label: string
  /** Count shown at the end, like new messages; hidden at zero. */
  readonly badge?: number
  /** Other pages that belong to this item, like a tab of it. */
  readonly alsoActiveOn?: readonly string[]
}

const baseClassName =
  'flex items-center gap-3 rounded-control px-3 py-2 text-admin-body transition-colors'

export const isActivePath = (pathname: string, href: string): boolean =>
  href === '/admin' ? pathname === href : pathname.startsWith(href)

export const AdminNavLink = ({
  href,
  icon,
  label,
  badge = 0,
  alsoActiveOn = [],
}: AdminNavLinkProps) => {
  const pathname = usePathname()
  const active = [href, ...alsoActiveOn].some((path) =>
    isActivePath(pathname, path),
  )

  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`${baseClassName} ${active ? 'bg-surface-selection text-content-primary' : 'text-content-secondary hover:text-content-primary'}`}
    >
      {icon}
      {label}
      {badge > 0 ? (
        <span className="ml-auto rounded-full bg-status-info-soft px-2 py-0.5 font-mono text-admin-label text-content-accent">
          {badge}
          <span className="sr-only"> nuevos</span>
        </span>
      ) : null}
    </Link>
  )
}

type AdminNavPlaceholderProps = {
  readonly icon: ReactNode
  readonly label: string
}

/** A section that arrives in a later block; shown so the menu matches the design. */
export const AdminNavPlaceholder = ({
  icon,
  label,
}: AdminNavPlaceholderProps) => (
  <span
    aria-disabled="true"
    className={`${baseClassName} cursor-not-allowed text-content-tertiary`}
  >
    {icon}
    {label}
    <span className="ml-auto font-mono text-admin-label uppercase">Pronto</span>
  </span>
)
