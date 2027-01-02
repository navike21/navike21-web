import { cx } from '@shared/ui'

import type { ItemTone, PostBlock, PostItem } from '../domain/post'

type Items = { readonly items: readonly PostItem[] }

const Lead = ({ item }: { readonly item: PostItem }) =>
  item.lead ? (
    <strong className="block font-semibold text-content-primary">
      {item.lead}
    </strong>
  ) : null

/** Numbered steps, each in its own card. */
const Steps = ({ items }: Items) => (
  <ol data-reveal-items="" className="flex flex-col gap-3">
    {items.map((item, index) => (
      <li
        key={item.lead ?? item.text}
        className="flex gap-5 rounded-field border border-line-subtle bg-night-900 p-5 md:p-6"
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-status-info-soft font-mono text-label text-cyan-300 tabular-nums"
        >
          {index + 1}
        </span>
        <p className="flex flex-col gap-1 text-body text-content-secondary">
          <Lead item={item} />
          {item.text}
        </p>
      </li>
    ))}
  </ol>
)

const TONE_DOTS: Record<ItemTone, string> = {
  good: 'bg-status-success',
  fair: 'bg-status-warning',
  poor: 'bg-status-error',
}

/** A label and what it means, one per row; some carry a coloured dot. */
const Terms = ({ items }: Items) => (
  <dl
    data-reveal-items=""
    className="flex flex-col overflow-hidden rounded-field border border-line-subtle bg-night-900"
  >
    {items.map((item) => (
      <div
        key={item.lead ?? item.text}
        className="flex gap-4 border-line-subtle px-5 py-4 not-first:border-t md:px-6"
      >
        <dt className="flex w-32 shrink-0 items-center gap-3 font-mono text-label text-cyan-300">
          {item.tone ? (
            <span
              aria-hidden="true"
              className={cx(
                'size-2.5 shrink-0 rounded-full',
                TONE_DOTS[item.tone],
              )}
            />
          ) : null}
          {item.lead}
        </dt>
        <dd className="text-body text-content-primary">{item.text}</dd>
      </div>
    ))}
  </dl>
)

const Checklist = ({ items }: Items) => (
  <ul data-reveal-items="" className="flex flex-col gap-4">
    {items.map((item) => (
      <li key={item.text} className="flex gap-4">
        <span
          aria-hidden="true"
          className="mt-1 size-4.5 shrink-0 rounded-[5px] border-2 border-cyan-300/70"
        />
        <span className="text-body-lg text-content-secondary">{item.text}</span>
      </li>
    ))}
  </ul>
)

const LISTS = { steps: Steps, terms: Terms, checklist: Checklist } as const

/** One part of a section: steps, pairs, boxes to tick, a note or a paragraph. */
export const PostBlockView = ({ block }: { readonly block: PostBlock }) => {
  if ('items' in block) {
    const List = LISTS[block.kind]
    return <List items={block.items} />
  }
  return block.kind === 'note' ? (
    <p
      data-reveal=""
      className="rounded-r-field border-l-2 border-cyan-300 bg-status-info-soft py-4 pr-5 pl-6 text-body text-content-primary"
    >
      {block.text}
    </p>
  ) : (
    <p data-reveal="" className="text-body-lg text-content-secondary">
      {block.text}
    </p>
  )
}
