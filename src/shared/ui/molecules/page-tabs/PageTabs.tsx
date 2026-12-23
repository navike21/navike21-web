import type { Route } from 'next'
import Link from 'next/link'

export type PageTab = {
  readonly href: Route
  readonly label: string
}

type PageTabsProps = {
  /** Names the navigation for screen readers. */
  readonly label: string
  readonly tabs: readonly PageTab[]
  readonly current: Route
}

/* Same look as Tabs, but each tab is its own page. */
const TAB_CLASSES = [
  'relative inline-flex h-10 items-center rounded-control px-3.5 text-admin-body font-medium whitespace-nowrap text-content-secondary',
  'transition duration-(--duration-base) ease-out-soft',
  'hover:bg-state-hover hover:text-content-primary active:bg-state-pressed',
  'aria-[current=page]:font-semibold aria-[current=page]:text-content-primary',
  'after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-gradient-to-r after:from-cyan-500 after:to-violet-300 aria-[current=page]:after:scale-x-100',
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300',
].join(' ')

export const PageTabs = ({ label, tabs, current }: PageTabsProps) => (
  <nav aria-label={label} className="flex gap-1 border-b border-line-subtle">
    {tabs.map((tab) => (
      <Link
        key={tab.href}
        href={tab.href}
        aria-current={tab.href === current ? 'page' : undefined}
        className={TAB_CLASSES}
      >
        {tab.label}
      </Link>
    ))}
  </nav>
)
