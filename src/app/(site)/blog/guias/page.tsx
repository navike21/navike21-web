import {
  blogCategory,
  blogCategoryPosts,
  BlogCategoryScreen,
  categoryJsonLd,
  categoryMetadata,
} from '@modules/blog'
import { serializeJsonLd, SITE_ORIGIN } from '@modules/site'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

const category = blogCategory('guias')

export const metadata: Metadata = category ? categoryMetadata(category) : {}

/** /blog/guias: every guide, with a filter by topic. */
export default function GuidesPage() {
  if (!category) notFound()
  const posts = blogCategoryPosts(category)
  return (
    <>
      <script
        type="application/ld+json"
        // Static data built here and escaped, never user input.
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(categoryJsonLd(SITE_ORIGIN, category, posts)),
        }}
      />
      <BlogCategoryScreen category={category} posts={posts} />
    </>
  )
}
