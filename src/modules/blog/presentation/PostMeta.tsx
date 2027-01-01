import { cx } from '@shared/ui'

import type { BlogPost } from '../domain/post'
import { publishedLabel, readingLabel } from '../domain/postLabels'

/** The category as a small pill, as on cards and the entry's head. */
export const CategoryTag = ({
  name,
  className,
}: {
  readonly name: string
  readonly className?: string
}) => (
  <span
    className={cx(
      'inline-flex h-7 items-center rounded-full bg-status-info-soft px-3 font-mono text-admin-small font-medium text-cyan-300',
      className,
    )}
  >
    {name}
  </span>
)

/** Category, topic, minutes to read and the day it went up. */
export const PostMeta = ({ post }: { readonly post: BlogPost }) => (
  <p className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-admin-small text-content-tertiary">
    <CategoryTag name={post.category} />
    <span className="text-content-secondary">{post.topic}</span>
    <span aria-hidden="true">·</span>
    <span>{readingLabel(post)}</span>
    <span aria-hidden="true">·</span>
    <time dateTime={post.publishedAt}>{publishedLabel(post)}</time>
  </p>
)
