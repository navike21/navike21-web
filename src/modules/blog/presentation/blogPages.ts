import { SITE_OPEN_GRAPH } from '@modules/site'
import type { Metadata } from 'next'

import {
  BLOG_CATEGORIES,
  BLOG_PATH,
  type BlogCategory,
  type BlogPost,
  categoryHref,
  findCategory,
  findPost,
  postHref,
  postsInCategory,
  relatedPosts,
  serviceKeyOfOffer,
} from '../domain/post'
import { BLOG_POSTS } from '../domain/posts'

const BLOG_TITLE = 'Blog: guías para tu negocio'
const BLOG_DESCRIPTION =
  'Guías gratis de navike21 para ordenar tu negocio, aparecer en Google, medir tu web, cuidar tu marca y vender mejor por WhatsApp.'

/** Every entry, for the index, the sitemap and the static pages. */
export const blogPosts = (): readonly BlogPost[] => BLOG_POSTS

export const blogPost = (slug: string): BlogPost | undefined =>
  findPost(BLOG_POSTS, slug)

/** A category by its slug, such as guias. */
export const blogCategory = (slug: string): BlogCategory | undefined =>
  findCategory(slug)

/** The entries of a category, in the blog's order. */
export const blogCategoryPosts = (
  category: BlogCategory,
): readonly BlogPost[] => postsInCategory(BLOG_POSTS, category)

/** Three entries of the same category to read after this one. */
export const blogRelated = (post: BlogPost): readonly BlogPost[] =>
  relatedPosts(BLOG_POSTS, post)

/** The hrefs of the index, each category and every entry, for the sitemap. */
export const blogHrefs = (): readonly string[] => [
  BLOG_PATH,
  ...BLOG_CATEGORIES.map(categoryHref),
  ...BLOG_POSTS.map(postHref),
]

/**
 * Each entry's address and the service its offer belongs to, so the
 * Conversemos form on that entry comes with that answer picked.
 */
export const blogServicePages = (): readonly {
  readonly key: string
  readonly href: string
}[] =>
  BLOG_POSTS.map((post) => ({
    key: serviceKeyOfOffer(post.offer),
    href: postHref(post),
  }))

export const blogMetadata: Metadata = {
  title: BLOG_TITLE,
  description: BLOG_DESCRIPTION,
  alternates: { canonical: BLOG_PATH },
  openGraph: {
    ...SITE_OPEN_GRAPH,
    type: 'website',
    title: BLOG_TITLE,
    description: BLOG_DESCRIPTION,
    url: BLOG_PATH,
  },
}

/** Title, description and share image of one entry. */
export const postMetadata = (slug: string): Metadata => {
  const post = blogPost(slug)
  if (!post) return { title: 'Entrada no encontrada' }
  const href = postHref(post)
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: href },
    openGraph: {
      ...SITE_OPEN_GRAPH,
      type: 'article',
      title: post.title,
      description: post.summary,
      url: href,
      publishedTime: post.publishedAt,
      section: post.category,
      images: [
        {
          url: post.shareImage.url,
          width: post.shareImage.width,
          height: post.shareImage.height,
          alt: post.shareImage.alt,
        },
      ],
    },
  }
}

/** Title, description and address of a category's page. */
export const categoryMetadata = (category: BlogCategory): Metadata => {
  const href = categoryHref(category)
  return {
    title: category.title,
    description: category.description,
    alternates: { canonical: href },
    openGraph: {
      ...SITE_OPEN_GRAPH,
      type: 'website',
      title: category.title,
      description: category.description,
      url: href,
    },
  }
}
