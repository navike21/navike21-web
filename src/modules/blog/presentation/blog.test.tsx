import { render, screen, within } from '@testing-library/react'

import { BLOG_POSTS } from '../domain/posts'
import { BlogIndexScreen } from './BlogIndexScreen'
import {
  blogHrefs,
  blogMetadata,
  blogPost,
  blogPosts,
  blogServicePages,
  postMetadata,
} from './blogPages'
import { BlogPostScreen } from './BlogPostScreen'
import { PostBlockView } from './PostBlocks'

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('BlogIndexScreen', () => {
  it('links every guide with its topic and never ties the blog to TikTok', () => {
    // Arrange
    const posts = blogPosts()

    // Act
    render(<BlogIndexScreen posts={posts} />)

    // Assert
    const list = screen.getByRole('list')
    const links = within(list).getAllByRole('link')
    expect(links).toHaveLength(6)
    expect(links[0]).toHaveAttribute(
      'href',
      '/blog/3-senales-de-que-tu-negocio-necesita-un-sistema',
    )
    expect(
      within(list).getByText('Guías · WhatsApp Business'),
    ).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/tiktok/i)
  })
})

describe('BlogPostScreen', () => {
  const post = BLOG_POSTS[2]!
  const others = BLOG_POSTS.filter(({ slug }) => slug !== post.slug)

  it('shows the guide with its steps, scores, PDF and the way to Conversemos', () => {
    // Arrange
    const withPdf = {
      ...post,
      pdfUrl: '/blog/pdf/mide-la-velocidad-de-tu-web.pdf',
    }
    const view = <BlogPostScreen post={withPdf} others={others} />

    // Act
    render(view)

    // Assert
    expect(screen.getByText('Guía · Velocidad web')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: post.title }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('LCP: cuánto tarda en verse lo principal.'),
    ).toBeInTheDocument()
    expect(screen.getByText('90 a 100:')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Descargar la guía en PDF' }),
    ).toHaveAttribute('href', '/blog/pdf/mide-la-velocidad-de-tu-web.pdf')
    expect(screen.getByRole('link', { name: 'Escríbenos' })).toHaveAttribute(
      'href',
      '#conversemos',
    )
    expect(screen.getByRole('link', { name: 'Blog' })).toHaveAttribute(
      'href',
      '/blog',
    )
  })

  it('offers the other five guides to keep reading', () => {
    // Arrange
    const view = <BlogPostScreen post={post} others={others} />

    // Act
    render(view)

    // Assert
    const more = screen.getByRole('region', { name: 'Más guías' })
    expect(within(more).getAllByRole('link')).toHaveLength(5)
  })

  it('leaves out the PDF button and the list when there is nothing to show', () => {
    // Arrange
    const bare = { ...post, pdfUrl: undefined }

    // Act
    render(<BlogPostScreen post={bare} others={[]} />)

    // Assert
    expect(
      screen.queryByRole('link', { name: 'Descargar la guía en PDF' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Más guías')).not.toBeInTheDocument()
  })
})

describe('blog pages', () => {
  it('gives the sitemap the index and every entry', () => {
    // Arrange
    const build = blogHrefs

    // Act
    const hrefs = build()

    // Assert
    expect(hrefs).toHaveLength(7)
    expect(hrefs[0]).toBe('/blog')
  })

  it('picks the service of each entry in the Conversemos form', () => {
    // Arrange
    const build = blogServicePages

    // Act
    const pages = build()

    // Assert
    expect(pages).toContainEqual({
      key: 'web',
      href: '/blog/mide-la-velocidad-de-tu-web',
    })
    expect(pages).toContainEqual({
      key: 'brand',
      href: '/blog/un-logo-no-es-una-marca',
    })
  })

  it('shares an entry as an article with its own image', () => {
    // Arrange
    const slug = 'revisa-tu-negocio-en-google-maps'

    // Act
    const metadata = postMetadata(slug)

    // Assert
    expect(metadata.alternates?.canonical).toBe(`/blog/${slug}`)
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      url: `/blog/${slug}`,
      images: [{ url: `/blog/img/${slug}-og.jpg`, width: 1200, height: 630 }],
    })
  })

  it('names a missing entry and never breaks', () => {
    // Arrange
    const slug = 'no-existe'

    // Act
    const metadata = postMetadata(slug)

    // Assert
    expect(blogPost(slug)).toBeUndefined()
    expect(metadata.title).toBe('Entrada no encontrada')
  })

  it('gives the index its own title and address', () => {
    // Arrange
    const metadata = blogMetadata

    // Act
    const canonical = metadata.alternates?.canonical

    // Assert
    expect(canonical).toBe('/blog')
    expect(metadata.title).toBe('Blog: guías para tu negocio')
  })
})

describe('PostBlockView', () => {
  it('shows list lines without a bold lead and plain paragraphs', () => {
    // Arrange
    const blocks = [
      { kind: 'steps', items: [{ text: 'Paso sin título.' }] },
      { kind: 'terms', items: [{ text: 'Sin etiqueta.' }] },
      { kind: 'text', text: 'Un párrafo.' },
    ] as const

    // Act
    render(
      <>
        {blocks.map((block) => (
          <PostBlockView key={block.kind} block={block} />
        ))}
      </>,
    )

    // Assert
    expect(
      screen.getByText('Paso sin título.').querySelector('strong'),
    ).toBeNull()
    expect(screen.getByText('Sin etiqueta.')).toBeInTheDocument()
    expect(screen.getByText('Un párrafo.').tagName).toBe('P')
  })
})
