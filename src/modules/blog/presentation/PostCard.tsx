import { ArrowLabel, cx } from '@shared/ui'
import Image from 'next/image'

import { type BlogPost, postHref } from '../domain/post'
import { readingLabel } from '../domain/postLabels'
import { type PostList, PostSelectLink } from './blogTracking'
import { CategoryTag } from './PostMeta'

const FRAME =
  'group flex h-full overflow-hidden rounded-card border border-line-subtle bg-night-900 transition-colors hover:border-line-base focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300'

const COVER =
  'object-cover object-top transition-transform duration-(--duration-sheen) ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none'

/**
 * An entry in a list: its cover, category and topic, title, summary and
 * minutes to read. `featured` lays it wide, image beside the text, to open
 * the blog's index.
 */
export const PostCard = ({
  post,
  list,
  featured = false,
  priority = false,
}: {
  readonly post: BlogPost
  /** Where the card is listed, for GA4. */
  readonly list: PostList
  readonly featured?: boolean
  /** The first cards, visible as the page opens. */
  readonly priority?: boolean
}) => (
  <PostSelectLink
    slug={post.slug}
    list={list}
    href={postHref(post)}
    className={cx(FRAME, featured ? 'flex-col md:flex-row' : 'flex-col')}
  >
    <div
      className={cx(
        'relative overflow-hidden bg-night-800',
        featured
          ? 'aspect-4/3 md:aspect-auto md:min-h-105 md:w-[55%]'
          : 'aspect-4/3',
      )}
    >
      <Image
        src={post.cover.url}
        alt={post.cover.alt}
        fill
        priority={priority}
        sizes={
          featured
            ? '(min-width: 768px) 55vw, 100vw'
            : '(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw'
        }
        className={COVER}
      />
    </div>
    <div
      className={cx(
        'flex flex-1 flex-col gap-4',
        featured ? 'p-6 md:justify-center md:p-12' : 'p-6 md:p-8',
      )}
    >
      {featured ? (
        <p className="font-mono text-label text-cyan-300 uppercase">
          Lo más reciente
        </p>
      ) : null}
      <p className="flex flex-wrap items-center gap-3 font-mono text-admin-small text-content-tertiary">
        <CategoryTag name={post.category} />
        {post.topic}
      </p>
      <h3
        className={cx(
          'font-display font-semibold',
          featured ? 'text-h4 md:text-h3' : 'text-h4',
        )}
      >
        {post.title}
      </h3>
      <p className="text-body text-content-secondary">{post.summary}</p>
      <p className="mt-auto flex items-center justify-between gap-4 pt-2 font-mono text-admin-small text-content-tertiary">
        {readingLabel(post)}
        <ArrowLabel arrowClassName="size-5 text-cyan-300">
          <span className="sr-only">Leer la guía</span>
        </ArrowLabel>
      </p>
    </div>
  </PostSelectLink>
)
