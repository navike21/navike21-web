import { ScrollScenes, SITE_CONTAINER } from '@modules/site'
import { Glow } from '@shared/ui'

import { BLOG_PATH, type BlogCategory, type BlogPost } from '../domain/post'
import { Breadcrumb } from './Breadcrumb'
import { PostCard } from './PostCard'
import { TopicFilter } from './TopicFilter'

const countLabel = (count: number, category: BlogCategory): string =>
  `${count} ${count === 1 ? 'guía' : category.name.toLowerCase()}`

/** /blog/<category>: what the category is for and all of its entries, by topic. */
export const BlogCategoryScreen = ({
  category,
  posts,
}: {
  readonly category: BlogCategory
  /** The category's entries, in the blog's order. */
  readonly posts: readonly BlogPost[]
}) => (
  <ScrollScenes>
    <section className="relative isolate overflow-hidden pt-36 pb-12 md:pt-44 md:pb-16">
      <div aria-hidden="true" className="-z-10">
        <Glow color="violet" className="top-40 -left-60 size-[900px]" />
        <Glow className="-top-40 left-[60%] size-[700px]" />
      </div>
      <div
        data-hero-text=""
        className={`${SITE_CONTAINER} flex max-w-4xl flex-col gap-6`}
      >
        <Breadcrumb
          crumbs={[{ name: 'Blog', href: BLOG_PATH }, { name: category.name }]}
        />
        <h1 className="font-display text-h2 font-light md:text-h1">
          {category.name}
        </h1>
        <p className="max-w-2xl text-body text-content-secondary md:text-body-lg">
          {category.description}
        </p>
        <p className="font-mono text-label text-content-tertiary">
          {countLabel(posts.length, category)}
        </p>
      </div>
    </section>
    <section aria-label={category.name} className="pb-24 md:pb-32">
      <div className={SITE_CONTAINER}>
        <TopicFilter
          cards={posts.map((post, index) => ({
            key: post.slug,
            topic: post.topic,
            card: <PostCard post={post} list="category" priority={index < 3} />,
          }))}
        />
      </div>
    </section>
  </ScrollScenes>
)
