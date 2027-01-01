import {
  blogPost,
  blogPosts,
  BlogPostScreen,
  postJsonLd,
  postMetadata,
} from '@modules/blog'
import { serializeJsonLd, SITE_ORIGIN } from '@modules/site'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

type PostPageProps = {
  readonly params: Promise<{ slug: string }>
}

/** Only the entries in code exist; any other address is a 404. */
export const dynamicParams = false

export function generateStaticParams() {
  return blogPosts().map(({ slug }) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  return postMetadata((await params).slug)
}

export default async function PostPage({ params }: PostPageProps) {
  const post = blogPost((await params).slug)
  if (!post) notFound()
  return (
    <>
      <script
        type="application/ld+json"
        // Static data built here and escaped, never user input.
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(postJsonLd(SITE_ORIGIN, post)),
        }}
      />
      <BlogPostScreen
        post={post}
        others={blogPosts().filter(({ slug }) => slug !== post.slug)}
      />
    </>
  )
}
