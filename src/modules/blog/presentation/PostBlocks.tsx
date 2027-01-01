import type { PostBlock } from '../domain/post'

const Steps = ({
  items,
}: {
  readonly items: Extract<PostBlock, { kind: 'steps' }>['items']
}) => (
  <ol data-reveal-items="" className="flex flex-col gap-6">
    {items.map((item, index) => (
      <li key={item.title} className="flex gap-5">
        <span
          aria-hidden="true"
          className="font-mono text-label text-cyan-300 tabular-nums"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        <p className="text-body-lg text-content-secondary">
          <strong className="font-semibold text-content-primary">
            {item.title}
          </strong>{' '}
          {item.text}
        </p>
      </li>
    ))}
  </ol>
)

const Terms = ({
  items,
}: {
  readonly items: Extract<PostBlock, { kind: 'terms' }>['items']
}) => (
  <dl data-reveal-items="" className="flex flex-col">
    {items.map((item) => (
      <div
        key={item.label}
        className="flex gap-4 border-t border-line-strong py-4 last:border-b"
      >
        <dt className="w-28 shrink-0 font-mono text-label text-cyan-300">
          {item.label}
        </dt>
        <dd className="text-body-lg text-content-primary">{item.text}</dd>
      </div>
    ))}
  </dl>
)

const Checklist = ({ items }: { readonly items: readonly string[] }) => (
  <ul data-reveal-items="" className="flex flex-col gap-4">
    {items.map((item) => (
      <li key={item} className="flex gap-4">
        <span
          aria-hidden="true"
          className="mt-1.5 size-4.5 shrink-0 rounded-[5px] border-2 border-cyan-300/70"
        />
        <span className="text-body-lg text-content-secondary">{item}</span>
      </li>
    ))}
  </ul>
)

const Note = ({ text }: { readonly text: string }) => (
  <p
    data-reveal=""
    className="border-l-2 border-cyan-300 bg-white/4 py-4 pr-5 pl-6 text-body-lg text-content-primary"
  >
    {text}
  </p>
)

/** One part of a section: steps, a short list, a checklist or a note. */
export const PostBlockView = ({ block }: { readonly block: PostBlock }) => {
  switch (block.kind) {
    case 'steps':
      return <Steps items={block.items} />
    case 'terms':
      return <Terms items={block.items} />
    case 'checklist':
      return <Checklist items={block.items} />
    default:
      return <Note text={block.text} />
  }
}
