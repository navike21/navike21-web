import {
  BLOG_PATH,
  type BlogCategory,
  type BlogPost,
  categoryHref,
  categoryOf,
  postHref,
} from './post'

const PUBLISHER = (siteUrl: URL) => ({
  '@type': 'Organization',
  name: 'navike21',
  url: siteUrl.href,
  logo: { '@type': 'ImageObject', url: new URL('/apple-icon', siteUrl).href },
})

const absolute = (path: string, siteUrl: URL): string =>
  new URL(path, siteUrl).href

type Crumb = { readonly name: string; readonly path: string }

const breadcrumbJsonLd = (siteUrl: URL, crumbs: readonly Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.name,
    item: absolute(crumb.path, siteUrl),
  })),
})

const HOME: Crumb = { name: 'Inicio', path: '/' }
const BLOG: Crumb = { name: 'Blog', path: BLOG_PATH }

/** The blog's index: its name, what it holds and the entries, in order. */
export const blogJsonLd = (siteUrl: URL, posts: readonly BlogPost[]) => ({
  '@context': 'https://schema.org',
  '@type': 'Blog',
  name: 'Blog de navike21',
  url: absolute(BLOG_PATH, siteUrl),
  inLanguage: 'es-PE',
  publisher: PUBLISHER(siteUrl),
  blogPost: posts.map((post) => ({
    '@type': 'BlogPosting',
    headline: post.title,
    url: absolute(postHref(post), siteUrl),
    datePublished: post.publishedAt,
  })),
})

/**
 * A category's page: its entries as a collection and the path
 * Inicio › Blog › category.
 */
export const categoryJsonLd = (
  siteUrl: URL,
  category: BlogCategory,
  posts: readonly BlogPost[],
) => [
  {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.title,
    description: category.description,
    url: absolute(categoryHref(category), siteUrl),
    inLanguage: 'es-PE',
    hasPart: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: absolute(postHref(post), siteUrl),
    })),
  },
  breadcrumbJsonLd(siteUrl, [
    HOME,
    BLOG,
    { name: category.name, path: categoryHref(category) },
  ]),
]

/**
 * One entry for Google: the article and the path
 * Inicio › Blog › category › entry, so results can show where it sits.
 */
export const postJsonLd = (siteUrl: URL, post: BlogPost) => [
  {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    image: [
      absolute(post.cover.url, siteUrl),
      absolute(post.shareImage.url, siteUrl),
    ],
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    inLanguage: 'es-PE',
    articleSection: post.category,
    keywords: post.topic,
    mainEntityOfPage: absolute(postHref(post), siteUrl),
    author: PUBLISHER(siteUrl),
    publisher: PUBLISHER(siteUrl),
  },
  breadcrumbJsonLd(siteUrl, [
    HOME,
    BLOG,
    { name: categoryOf(post).name, path: categoryHref(categoryOf(post)) },
    { name: post.title, path: postHref(post) },
  ]),
]
