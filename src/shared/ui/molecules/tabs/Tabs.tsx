'use client'

import {
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react'

import { cx } from '../../lib/cx'
import { type TabItem, tabForKey } from './tabKeys'

type TabsProps<Id extends string> = {
  /** Names the tab list for screen readers. */
  readonly label: string
  readonly tabs: readonly TabItem<Id>[]
  /** Renders the panel of the selected tab. */
  readonly children: (selected: Id) => ReactNode
  readonly defaultValue?: Id
  /** Controlled selection; pair it with onValueChange. */
  readonly value?: Id
  readonly onValueChange?: (id: Id) => void
  readonly className?: string
}

/*
 * The active tab carries a 2 px brand bar inside its own box that grows from
 * the centre; hover and focus also stay inside the tab.
 */
const TAB_CLASSES = [
  'relative inline-flex h-10 items-center rounded-control px-3.5 text-admin-body font-medium whitespace-nowrap text-content-secondary',
  'transition duration-(--duration-base) ease-out-soft',
  'not-disabled:hover:bg-state-hover not-disabled:hover:text-content-primary not-disabled:active:bg-state-pressed',
  'aria-selected:font-semibold aria-selected:text-content-primary',
  'after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-gradient-to-r after:from-cyan-500 after:to-violet-300 after:transition-transform after:duration-(--duration-slow) after:ease-out-soft aria-selected:after:scale-x-100',
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300',
  'disabled:cursor-not-allowed disabled:opacity-40',
  'motion-reduce:after:transition-none',
].join(' ')

const firstEnabled = <Id extends string>(tabs: readonly TabItem<Id>[]) =>
  tabs.find((tab) => !tab.disabled)?.id

export const Tabs = <Id extends string>({
  label,
  tabs,
  children,
  defaultValue,
  value,
  onValueChange,
  className,
}: TabsProps<Id>) => {
  const baseId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const [uncontrolled, setUncontrolled] = useState(
    defaultValue ?? firstEnabled(tabs),
  )
  const selected = value ?? uncontrolled
  const idOf = (id: Id, part: 'tab' | 'panel') => `${baseId}-${part}-${id}`

  const select = (id: Id) => {
    setUncontrolled(id)
    onValueChange?.(id)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (selected === undefined) return
    const next = tabForKey(tabs, selected, event.key)
    if (next === undefined) return
    event.preventDefault()
    select(next)
    listRef.current
      ?.querySelector<HTMLElement>(`#${CSS.escape(idOf(next, 'tab'))}`)
      ?.focus()
  }

  return (
    <div className={cx('flex flex-col gap-6', className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="flex gap-1 border-b border-line-subtle"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={idOf(tab.id, 'tab')}
            type="button"
            role="tab"
            aria-selected={tab.id === selected}
            aria-controls={
              tab.id === selected ? idOf(tab.id, 'panel') : undefined
            }
            tabIndex={tab.id === selected ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => select(tab.id)}
            className={TAB_CLASSES}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {selected === undefined ? null : (
        <div
          id={idOf(selected, 'panel')}
          role="tabpanel"
          aria-labelledby={idOf(selected, 'tab')}
          tabIndex={0}
          className="rounded-control focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300"
        >
          {children(selected)}
        </div>
      )}
    </div>
  )
}
