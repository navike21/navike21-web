import {
  BLOG_CATEGORIES,
  type BlogPost,
  categoryHref,
  categoryOf,
  featuredPost,
  findCategory,
  postsInCategory,
  readingMinutes,
  relatedPosts,
} from './post'
import { publishedLabel, readingLabel, sectionId } from './postLabels'
import { BLOG_POSTS } from './posts'

const entry = (slug: string, extra: Partial<BlogPost> = {}): BlogPost => ({
  ...BLOG_POSTS[0]!,
  slug,
  related: [],
  ...extra,
})

const words = (count: number): string =>
  Array.from({ length: count }, () => 'palabra').join(' ')

describe('blog categories', () => {
  it('gives each category its page and never lets an entry take its address', () => {
    // Arrange
    const slugs = new Set(BLOG_POSTS.map(({ slug }) => slug))

    // Act
    const pages = BLOG_CATEGORIES.map(categoryHref)

    // Assert
    expect(pages).toEqual(['/blog/guias'])
    for (const { slug } of BLOG_CATEGORIES) expect(slugs.has(slug)).toBe(false)
    expect(findCategory('guias')?.name).toBe('Guías')
    expect(findCategory('otra')).toBeUndefined()
  })

  it('puts every entry in its category', () => {
    // Arrange
    const [guides] = BLOG_CATEGORIES

    // Act
    const posts = postsInCategory(BLOG_POSTS, guides)

    // Assert
    expect(posts).toHaveLength(6)
    expect(categoryOf(BLOG_POSTS[3]!).slug).toBe('guias')
  })
})

describe('readingMinutes', () => {
  it('counts 200 words a minute, rounded up, and at least one', () => {
    // Arrange
    const title = 'Hola'

    // Act
    const short = readingMinutes({ title, summary: '', body: '' })
    const long = readingMinutes({ title: '', summary: '', body: words(401) })

    // Assert
    expect(short).toBe(1)
    expect(long).toBe(3)
  })

  it('reads every guide in about two minutes', () => {
    // Arrange
    const posts = BLOG_POSTS

    // Act
    const labels = posts.map(readingLabel)

    // Assert
    expect(new Set(labels)).toEqual(new Set(['2 min de lectura']))
  })
})

describe('relatedPosts', () => {
  it('suggests the entries it names first, in order, then fills up from the category', () => {
    // Arrange
    const posts = [
      entry('a', { related: ['c', 'no-existe'] }),
      entry('b', { topic: 'Otro' }),
      entry('c', { topic: 'Otro' }),
      entry('d', { topic: 'Mismo' }),
      entry('e'),
    ]

    // Act
    const related = relatedPosts(posts, posts[0]!)

    // Assert
    expect(related.map(({ slug }) => slug)).toEqual(['c', 'e', 'b'])
  })

  it('never suggests the entry itself', () => {
    // Arrange
    const post = BLOG_POSTS[0]!

    // Act
    const related = relatedPosts(BLOG_POSTS, post, 10)

    // Assert
    expect(related).toHaveLength(5)
    expect(related).not.toContain(post)
  })
})

describe('featuredPost', () => {
  it('opens with the entry marked as featured, or else the newest', () => {
    // Arrange
    const plain = [
      entry('vieja', { publishedAt: '2026-01-01T00:00:00-05:00' }),
      entry('nueva', { publishedAt: '2027-02-01T00:00:00-05:00' }),
    ]

    // Act
    const marked = featuredPost(BLOG_POSTS)
    const newest = featuredPost(plain)

    // Assert
    expect(marked?.slug).toBe('mide-la-velocidad-de-tu-web')
    expect(newest?.slug).toBe('nueva')
    expect(featuredPost([])).toBeUndefined()
  })
})

describe('entry labels', () => {
  it('writes the day in Lima with a short month', () => {
    // Arrange
    const late = { publishedAt: '2027-03-01T03:00:00Z' }

    // Act
    const label = publishedLabel(late)

    // Assert
    expect(publishedLabel(BLOG_POSTS[0]!)).toBe('1 ene 2027')
    expect(label).toBe('28 feb 2027')
  })

  it('turns a heading into an address without accents or signs', () => {
    // Arrange
    const heading = 'Paso 3: ¿Qué medidas importan?'

    // Act
    const id = sectionId(heading)

    // Assert
    expect(id).toBe('paso-3-que-medidas-importan')
  })
})
