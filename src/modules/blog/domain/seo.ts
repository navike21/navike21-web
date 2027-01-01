import { BLOG_PATH, type BlogPost, postHref } from './post'

const PUBLISHER = (siteUrl: URL) => ({
  '@type': 'Organization',
  name: 'navike21',
  url: siteUrl.href,
  logo: { '@type': 'ImageObject', url: new URL('/apple-icon', siteUrl).href },
})

const absolute = (path: string, siteUrl: URL): string =>
  new URL(path, siteUrl).href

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
 * One entry for Google: the article and the path Inicio › Blog › entry, so
 * results can show where it sits.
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
    keywords: post.tiktokKeyword,
    mainEntityOfPage: absolute(postHref(post), siteUrl),
    author: PUBLISHER(siteUrl),
    publisher: PUBLISHER(siteUrl),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { name: 'Inicio', path: '/' },
      { name: 'Blog', path: BLOG_PATH },
      { name: post.title, path: postHref(post) },
    ].map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absolute(crumb.path, siteUrl),
    })),
  },
]
