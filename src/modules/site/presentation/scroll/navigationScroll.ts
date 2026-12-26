/**
 * Whether a navigation should open the new page at its top. A link to
 * another page does; the browser's Back and Forward keep their place, and a
 * link to a #section scrolls to it.
 */
export const shouldScrollToTop = ({
  previous,
  next,
  fromHistory,
  hash,
}: {
  readonly previous: string | null
  readonly next: string
  readonly fromHistory: boolean
  readonly hash: string
}): boolean =>
  previous !== null && previous !== next && !fromHistory && hash === ''
