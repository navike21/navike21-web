import {
  BlogIndexScreen,
  blogJsonLd,
  blogMetadata,
  blogPosts,
} from '@modules/blog'
import { serializeJsonLd, SITE_ORIGIN } from '@modules/site'
import type { Metadata } from 'next'

export const metadata: Metadata = blogMetadata

export default function BlogPage() {
  const posts = blogPosts()
  return (
    <>
      <script
        type="application/ld+json"
        // Static data built here and escaped, never user input.
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(blogJsonLd(SITE_ORIGIN, posts)),
        }}
      />
      <BlogIndexScreen posts={posts} />
    </>
  )
}
