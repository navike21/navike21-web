export type TabItem<Id extends string = string> = {
  readonly id: Id
  readonly label: string
  readonly disabled?: boolean
}

const step = <Id extends string>(
  tabs: readonly TabItem<Id>[],
  from: number,
  delta: 1 | -1,
): Id | undefined => {
  for (let offset = 1; offset <= tabs.length; offset += 1) {
    const index = (from + delta * offset + tabs.length) % tabs.length
    if (!tabs[index]?.disabled) return tabs[index]?.id
  }
  return undefined
}

const edge = <Id extends string>(
  tabs: readonly TabItem<Id>[],
  last: boolean,
): Id | undefined =>
  (last ? tabs.toReversed() : tabs).find((tab) => !tab.disabled)?.id

/**
 * The tab that a key moves to, following the W3C tabs pattern: arrows wrap
 * around and skip disabled tabs, Home and End jump to the ends.
 */
export const tabForKey = <Id extends string>(
  tabs: readonly TabItem<Id>[],
  current: Id,
  key: string,
): Id | undefined => {
  const index = tabs.findIndex((tab) => tab.id === current)
  if (key === 'ArrowRight') return step(tabs, index, 1)
  if (key === 'ArrowLeft') return step(tabs, index, -1)
  if (key === 'Home') return edge(tabs, false)
  if (key === 'End') return edge(tabs, true)
  return undefined
}
