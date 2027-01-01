import type { PostBlock, PostItem } from '../domain/post'

type Items = { readonly items: readonly PostItem[] }

const Steps = ({ items }: Items) => (
  <ol data-reveal-items="" className="flex flex-col gap-6">
    {items.map((item, index) => (
      <li key={item.lead ?? item.text} className="flex gap-5">
        <span
          aria-hidden="true"
          className="font-mono text-label text-cyan-300 tabular-nums"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <p className="text-body-lg text-content-secondary">
          {item.lead ? (
            <>
              <strong className="font-semibold text-content-primary">
                {item.lead}
              </strong>{' '}
            </>
          ) : null}
          {item.text}
        </p>
      </li>
    ))}
  </ol>
)

const Terms = ({ items }: Items) => (
  <dl data-reveal-items="" className="flex flex-col">
    {items.map((item) => (
      <div
        key={item.lead ?? item.text}
        className="flex gap-4 border-t border-line-strong py-4 last:border-b"
      >
        <dt className="w-28 shrink-0 font-mono text-label text-cyan-300">
          {item.lead}
        </dt>
        <dd className="text-body-lg text-content-primary">{item.text}</dd>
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
          className="mt-1.5 size-4.5 shrink-0 rounded-[5px] border-2 border-cyan-300/70"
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
      className="border-l-2 border-cyan-300 bg-white/4 py-4 pr-5 pl-6 text-body-lg text-content-primary"
    >
      {block.text}
    </p>
  ) : (
    <p data-reveal="" className="text-body-lg text-content-secondary">
      {block.text}
    </p>
  )
}
