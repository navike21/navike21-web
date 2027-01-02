import { existsSync } from 'node:fs'
import { join } from 'node:path'

import {
  BLOG_CATEGORIES,
  findPost,
  postHref,
  POST_OFFERS,
  serviceKeyOfOffer,
} from './post'
import { parsePostBody } from './postBody'
import { BLOG_POSTS } from './posts'
import { blogJsonLd, categoryJsonLd, postJsonLd } from './seo'

const SITE = new URL('https://navike21.com')
const publicFile = (url: string): string => join(process.cwd(), 'public', url)

const imagesOf = (post: (typeof BLOG_POSTS)[number]) => [
  post.cover,
  post.shareImage,
  ...parsePostBody(post.body).flatMap((section) =>
    section.image ? [section.image] : [],
  ),
]

describe('blog entries', () => {
  it('has the six guides, each at its own address and topic', () => {
    // Arrange
    const posts = BLOG_POSTS

    // Act
    const hrefs = posts.map(postHref)

    // Assert
    expect(hrefs).toEqual([
      '/blog/3-senales-de-que-tu-negocio-necesita-un-sistema',
      '/blog/revisa-tu-negocio-en-google-maps',
      '/blog/mide-la-velocidad-de-tu-web',
      '/blog/un-logo-no-es-una-marca',
      '/blog/whatsapp-o-tienda-en-linea',
      '/blog/trucos-gratis-de-whatsapp-business',
    ])
    expect(posts.map((post) => post.topic)).toEqual([
      'Gestión del negocio',
      'Google Maps',
      'Velocidad web',
      'Marca',
      'Tienda en línea',
      'WhatsApp Business',
    ])
  })

  it('ships every illustration and PDF it points to', () => {
    // Arrange
    const files = BLOG_POSTS.flatMap((post) => [
      ...imagesOf(post).map((image) => image.url),
      ...(post.pdfUrl ? [post.pdfUrl] : []),
    ])

    // Act
    const missing = files.filter((url) => !existsSync(publicFile(url)))

    // Assert
    expect(files).toHaveLength(6 * 6)
    expect(missing).toEqual([])
  })

  it('never ties what it shows to TikTok or to a comment', () => {
    // Arrange
    const shown = BLOG_POSTS.map(
      ({ tiktokKeyword: _word, tiktokDate: _date, ...post }) => post,
    )

    // Act
    const text = JSON.stringify(shown)

    // Assert
    expect(text).not.toMatch(/tiktok|comenta/i)
  })

  it('describes every illustration and never shows a price', () => {
    // Arrange
    const texts = BLOG_POSTS.map((post) => JSON.stringify(post))

    // Act
    const alts = BLOG_POSTS.flatMap(imagesOf).map((image) => image.alt)

    // Assert
    expect(alts.every((alt) => alt.length > 20)).toBe(true)
    expect(texts.some((text) => /S\/\s?\d/.test(text))).toBe(false)
  })

  it('finds an entry by its address and nothing else', () => {
    // Arrange
    const slug = 'mide-la-velocidad-de-tu-web'

    // Act
    const found = findPost(BLOG_POSTS, slug)
    const missing = findPost(BLOG_POSTS, 'web')

    // Assert
    expect(found?.offer).toBe('diagnostico-web')
    expect(missing).toBeUndefined()
  })

  it('ties every offer to a service of the site', () => {
    // Arrange
    const offers = POST_OFFERS

    // Act
    const keys = offers.map(serviceKeyOfOffer)

    // Assert
    expect(keys).toEqual(['apps', 'marketing', 'web', 'brand', 'web', 'apps'])
  })
})

describe('blog data for Google', () => {
  it('lists every entry of the blog with its address', () => {
    // Arrange
    const posts = BLOG_POSTS

    // Act
    const data = blogJsonLd(SITE, posts)

    // Assert
    expect(data['@type']).toBe('Blog')
    expect(data.url).toBe('https://navike21.com/blog')
    expect(data.blogPost).toHaveLength(6)
    expect(data.blogPost[2]?.url).toBe(
      'https://navike21.com/blog/mide-la-velocidad-de-tu-web',
    )
  })

  it('describes an entry as an article with its path from Inicio', () => {
    // Arrange
    const post = BLOG_POSTS[2]!

    // Act
    const [article, breadcrumbs] = postJsonLd(SITE, post)

    // Assert
    expect(article).toMatchObject({
      '@type': 'BlogPosting',
      headline: post.title,
      datePublished: '2027-01-01T00:00:00-05:00',
      mainEntityOfPage: 'https://navike21.com/blog/mide-la-velocidad-de-tu-web',
    })
    expect(breadcrumbs).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { position: 1, name: 'Inicio', item: 'https://navike21.com/' },
        { position: 2, name: 'Blog', item: 'https://navike21.com/blog' },
        {
          position: 3,
          name: 'Guías',
          item: 'https://navike21.com/blog/guias',
        },
        { position: 4, name: post.title },
      ],
    })
  })

  it('describes a category as a collection with its path from Inicio', () => {
    // Arrange
    const [category] = BLOG_CATEGORIES

    // Act
    const data = categoryJsonLd(SITE, category, BLOG_POSTS)

    // Assert
    expect(data).toMatchObject([
      {
        '@type': 'CollectionPage',
        url: 'https://navike21.com/blog/guias',
        hasPart: expect.arrayContaining([
          expect.objectContaining({ headline: BLOG_POSTS[0]!.title }),
        ]),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { position: 1 },
          { position: 2 },
          { position: 3, name: 'Guías' },
        ],
      },
    ])
  })
})
