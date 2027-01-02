import { fireEvent, render, screen, within } from '@testing-library/react'

import { BLOG_CATEGORIES } from '../domain/post'
import { BLOG_POSTS } from '../domain/posts'
import { BlogCategoryScreen } from './BlogCategoryScreen'
import { BlogIndexScreen } from './BlogIndexScreen'
import {
  blogCategory,
  blogCategoryPosts,
  blogHrefs,
  blogMetadata,
  blogPost,
  blogPosts,
  blogRelated,
  blogServicePages,
  categoryMetadata,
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
  it('opens on the latest guide, then lists the rest and never ties the blog to TikTok', () => {
    // Arrange
    const posts = blogPosts()

    // Act
    render(<BlogIndexScreen posts={posts} />)

    // Assert
    expect(screen.getByText('Lo más reciente').closest('a')).toHaveAttribute(
      'href',
      '/blog/mide-la-velocidad-de-tu-web',
    )
    const guides = screen.getByRole('region', { name: 'Guías' })
    const links = within(guides)
      .getAllByRole('link')
      .filter((link) => link.closest('li'))
    expect(links).toHaveLength(5)
    expect(links[0]).toHaveAttribute(
      'href',
      '/blog/3-senales-de-que-tu-negocio-necesita-un-sistema',
    )
    expect(within(guides).getByText('WhatsApp Business')).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/tiktok/i)
  })

  it('moves between all the entries and each category', () => {
    // Arrange
    const posts = blogPosts()

    // Act
    render(<BlogIndexScreen posts={posts} />)

    // Assert
    const chips = screen.getByRole('navigation', {
      name: 'Categorías del blog',
    })
    expect(within(chips).getByRole('link', { name: 'Todo' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(chips).getByRole('link', { name: 'Guías' })).toHaveAttribute(
      'href',
      '/blog/guias',
    )
  })
})

describe('BlogCategoryScreen', () => {
  const category = BLOG_CATEGORIES[0]

  it('shows the category with its path back, its count and every entry', () => {
    // Arrange
    const posts = blogCategoryPosts(category)

    // Act
    render(<BlogCategoryScreen category={category} posts={posts} />)

    // Assert
    const path = screen.getByRole('navigation', { name: 'Ruta' })
    expect(within(path).getByRole('link', { name: 'Blog' })).toHaveAttribute(
      'href',
      '/blog',
    )
    expect(within(path).getByText('Guías')).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByText('6 guías')).toBeInTheDocument()
    const grid = within(
      screen.getByRole('region', { name: 'Guías' }),
    ).getByRole('list')
    expect(within(grid).getAllByRole('listitem')).toHaveLength(6)
  })

  it('keeps only the guides of the topic picked, and brings them all back', () => {
    // Arrange
    render(
      <BlogCategoryScreen
        category={category}
        posts={blogCategoryPosts(category)}
      />,
    )
    const filter = screen.getByRole('group', { name: 'Filtrar por tema' })

    // Act
    fireEvent.click(
      within(filter).getByRole('button', { name: 'Velocidad web' }),
    )

    // Assert
    const grid = within(
      screen.getByRole('region', { name: 'Guías' }),
    ).getByRole('list')
    const items = within(grid).getAllByRole('listitem', {
      hidden: true,
    })
    expect(items.filter((item) => !item.hidden)).toHaveLength(1)
    fireEvent.click(
      within(filter).getByRole('button', { name: 'Todos los temas' }),
    )
    expect(items.filter((item) => !item.hidden)).toHaveLength(6)
  })
})

describe('BlogPostScreen', () => {
  const post = BLOG_POSTS[2]!
  const others = blogRelated(post)

  it('shows the guide with its steps, scores, PDF and the way to Conversemos', () => {
    // Arrange
    const withPdf = {
      ...post,
      pdfUrl: '/blog/pdf/mide-la-velocidad-de-tu-web.pdf',
    }
    const view = <BlogPostScreen post={withPdf} related={others} />

    // Act
    render(view)

    // Assert
    const path = screen.getByRole('navigation', { name: 'Ruta' })
    expect(within(path).getByRole('link', { name: 'Guías' })).toHaveAttribute(
      'href',
      '/blog/guias',
    )
    expect(within(path).getByText(post.title)).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByText('Velocidad web')).toBeInTheDocument()
    expect(
      within(screen.getByRole('article')).getByText('2 min de lectura'),
    ).toBeInTheDocument()
    expect(screen.getByText('1 ene 2027')).toHaveAttribute(
      'datetime',
      '2027-01-01T00:00:00-05:00',
    )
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
  })

  it('lists its parts to jump to, and marks the one being read', () => {
    // Arrange
    const view = <BlogPostScreen post={post} related={others} />

    // Act
    render(view)

    // Assert
    const toc = screen.getByRole('navigation', { name: 'En esta guía' })
    const parts = within(toc).getAllByRole('link')
    expect(parts[0]).toHaveAttribute('href', '#paso-1-mide')
    expect(parts[0]).toHaveAttribute('aria-current', 'location')
    expect(document.getElementById('paso-1-mide')).not.toBeNull()
  })

  it('offers three more guides of the same category', () => {
    // Arrange
    const view = <BlogPostScreen post={post} related={others} />

    // Act
    render(view)

    // Assert
    const more = screen.getByRole('region', { name: 'Más en Guías' })
    const cards = within(more)
      .getAllByRole('link')
      .filter((link) => link.closest('li'))
    expect(cards.map((card) => card.getAttribute('href'))).toEqual([
      '/blog/whatsapp-o-tienda-en-linea',
      '/blog/revisa-tu-negocio-en-google-maps',
      '/blog/3-senales-de-que-tu-negocio-necesita-un-sistema',
    ])
    expect(
      within(more).getByRole('link', { name: 'Ver todas las guías' }),
    ).toHaveAttribute('href', '/blog/guias')
  })

  it('leaves out the PDF button and the list when there is nothing to show', () => {
    // Arrange
    const bare = { ...post, pdfUrl: undefined }

    // Act
    render(<BlogPostScreen post={bare} related={[]} />)

    // Assert
    expect(
      screen.queryByRole('link', { name: 'Descargar la guía en PDF' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Más en Guías')).not.toBeInTheDocument()
  })
})

describe('blog pages', () => {
  it('gives the sitemap the index and every entry', () => {
    // Arrange
    const build = blogHrefs

    // Act
    const hrefs = build()

    // Assert
    expect(hrefs).toHaveLength(8)
    expect(hrefs.slice(0, 2)).toEqual(['/blog', '/blog/guias'])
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

describe('category pages', () => {
  it('finds a category by its address and gives it its own title', () => {
    // Arrange
    const category = blogCategory('guias')!

    // Act
    const metadata = categoryMetadata(category)

    // Assert
    expect(blogCategory('no-existe')).toBeUndefined()
    expect(metadata.alternates?.canonical).toBe('/blog/guias')
    expect(metadata.title).toBe('Guías para tu negocio')
  })
})

describe('PostBlockView', () => {
  it('shows list lines without a bold lead and plain paragraphs', () => {
    // Arrange
    const blocks = [
      { kind: 'steps', items: [{ text: 'Paso sin título.' }] },
      { kind: 'terms', items: [{ text: 'Sin etiqueta.' }] },
      {
        kind: 'terms',
        items: [{ lead: '0 a 49:', text: 'Lenta.', tone: 'poor' }],
      },
      { kind: 'text', text: 'Un párrafo.' },
    ] as const

    // Act
    render(
      <>
        {blocks.map((block) => (
          <PostBlockView key={JSON.stringify(block)} block={block} />
        ))}
      </>,
    )

    // Assert
    expect(
      screen.getByText('Paso sin título.').querySelector('strong'),
    ).toBeNull()
    expect(screen.getByText('Sin etiqueta.')).toBeInTheDocument()
    expect(screen.getByText('Un párrafo.').tagName).toBe('P')
    expect(
      screen.getByText('0 a 49:').querySelector('.bg-status-error'),
    ).not.toBeNull()
  })
})

describe('blog events in GA4', () => {
  const gtag = vi.fn<(command: string, name: string, params?: object) => void>()
  const post = BLOG_POSTS[2]!
  const others = BLOG_POSTS.filter(({ slug }) => slug !== post.slug)

  beforeEach(() => {
    vi.stubGlobal('gtag', gtag)
  })

  afterEach(() => {
    gtag.mockReset()
  })

  it('sends the opened entry with its slug, topic and offer', () => {
    // Arrange
    const view = <BlogPostScreen post={post} related={others} />

    // Act
    render(view)

    // Assert
    expect(gtag).toHaveBeenCalledWith('event', 'blog_post_view', {
      post_slug: 'mide-la-velocidad-de-tu-web',
      post_topic: 'Velocidad web',
      offer: 'diagnostico-web',
    })
  })

  it('sends the click to Conversemos with the entry and its offer', () => {
    // Arrange
    render(<BlogPostScreen post={post} related={others} />)

    // Act
    fireEvent.click(screen.getByRole('link', { name: 'Escríbenos' }))

    // Assert
    expect(gtag).toHaveBeenCalledWith('event', 'blog_contact_click', {
      post_slug: 'mide-la-velocidad-de-tu-web',
      offer: 'diagnostico-web',
    })
  })

  it('sends the PDF download with the entry', () => {
    // Arrange
    render(<BlogPostScreen post={post} related={others} />)

    // Act
    fireEvent.click(
      screen.getByRole('link', { name: 'Descargar la guía en PDF' }),
    )

    // Assert
    expect(gtag).toHaveBeenCalledWith('event', 'blog_pdf_download', {
      post_slug: 'mide-la-velocidad-de-tu-web',
    })
  })

  it('sends which guide was chosen and from which list', () => {
    // Arrange
    render(<BlogIndexScreen posts={blogPosts()} />)
    const [first] = within(
      screen.getByRole('region', { name: 'Guías' }),
    ).getAllByRole('link', { name: /necesita un sistema/ })

    // Act
    fireEvent.click(first!)
    fireEvent.click(screen.getByText('Lo más reciente'))

    // Assert
    expect(gtag).toHaveBeenCalledWith('event', 'blog_post_select', {
      post_slug: '3-senales-de-que-tu-negocio-necesita-un-sistema',
      list: 'blog_index',
    })
    expect(gtag).toHaveBeenCalledWith('event', 'blog_post_select', {
      post_slug: 'mide-la-velocidad-de-tu-web',
      list: 'blog_featured',
    })
  })
})
