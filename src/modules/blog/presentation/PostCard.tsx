import { ArrowLabel } from '@shared/ui'
import Image from 'next/image'

import { type BlogPost, postHref } from '../domain/post'
import { PostSelectLink } from './blogTracking'

/** An entry in a list: its cover, category and topic, title and summary. */
export const PostCard = ({
  post,
  priority = false,
  list,
}: {
  readonly post: BlogPost
  /** Where the card is listed, for GA4. */
  readonly list: 'blog_index' | 'more_posts'
  /** The first cards, visible as the page opens. */
  readonly priority?: boolean
}) => (
  <PostSelectLink
    slug={post.slug}
    list={list}
    href={postHref(post)}
    className="group flex h-full flex-col overflow-hidden rounded-card border border-line-subtle bg-night-900 transition-colors hover:border-line-base focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300"
  >
    <div className="relative aspect-4/3 overflow-hidden bg-night-800">
      <Image
        src={post.cover.url}
        alt={post.cover.alt}
        fill
        priority={priority}
        sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
        className="object-cover object-top transition-transform duration-(--duration-sheen) ease-out-soft group-hover:scale-[1.03] motion-reduce:transform-none"
      />
    </div>
    <div className="flex flex-1 flex-col gap-3 p-6 md:p-8">
      <p className="font-mono text-label text-cyan-300">
        {`${post.category} · ${post.topic}`}
      </p>
      <h2 className="font-display text-h4 font-semibold">
        <ArrowLabel arrowClassName="size-5 text-cyan-300">
          {post.title}
        </ArrowLabel>
      </h2>
      <p className="text-body text-content-secondary">{post.summary}</p>
    </div>
  </PostSelectLink>
)
