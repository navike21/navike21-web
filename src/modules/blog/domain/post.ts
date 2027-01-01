/**
 * A blog entry of navike21.com. Phase 1 keeps the entries in code; phase 2
 * moves them to the gestor with these same fields, so the content is copied,
 * not rewritten.
 */

/** The base of the blog: the index, and the address every entry hangs from. */
export const BLOG_PATH = '/blog'

/**
 * The big sections of the blog. Each has its own page at /blog/<slug>, so no
 * entry may use a category's slug as its own.
 */
export const BLOG_CATEGORIES = [
  {
    slug: 'guias',
    name: 'Guías',
    title: 'Guías para tu negocio',
    description:
      'Paso a paso para resolver algo concreto de tu negocio: aparecer en Google, medir tu web, ordenar tus pedidos o vender mejor por WhatsApp.',
  },
] as const
export type BlogCategory = (typeof BLOG_CATEGORIES)[number]
type BlogCategoryName = BlogCategory['name']

/** What the entry's final button offers, as the services of the site call it. */
export const POST_OFFERS = [
  'sistema-a-medida',
  'perfil-google',
  'diagnostico-web',
  'identidad-de-marca',
  'tienda-en-linea',
  'automatizacion',
] as const
export type PostOffer = (typeof POST_OFFERS)[number]

/**
 * The service each offer belongs to, by the service keys of the site, so the
 * Conversemos form on the entry comes with that answer picked.
 */
const SERVICE_KEY_BY_OFFER: Readonly<Record<PostOffer, string>> = {
  'sistema-a-medida': 'apps',
  'perfil-google': 'marketing',
  'diagnostico-web': 'web',
  'identidad-de-marca': 'brand',
  'tienda-en-linea': 'web',
  automatizacion: 'apps',
}

export const serviceKeyOfOffer = (offer: PostOffer): string =>
  SERVICE_KEY_BY_OFFER[offer]

export type PostImage = {
  readonly url: string
  readonly width: number
  readonly height: number
  readonly alt: string
}

/**
 * How a label and its meaning read, such as a score range: good, could be
 * better or poor. The page shows it as a green, amber or red dot.
 */
export type ItemTone = 'good' | 'fair' | 'poor'

/**
 * A line of a list: an optional bold lead, such as a step's title, its text
 * and, for label and meaning pairs, an optional tone.
 */
export type PostItem = {
  readonly lead?: string
  readonly text: string
  readonly tone?: ItemTone
}

/**
 * One part of a section's body: numbered steps, label and meaning pairs
 * (such as score ranges), boxes to tick, a highlighted note or a paragraph.
 */
export type PostBlock =
  | {
      readonly kind: 'steps' | 'terms' | 'checklist'
      readonly items: readonly PostItem[]
    }
  | { readonly kind: 'note' | 'text'; readonly text: string }

export type PostSection = {
  readonly heading: string
  readonly image?: PostImage
  readonly intro?: string
  readonly blocks: readonly PostBlock[]
}

export type BlogPost = {
  /** The address after /blog/, from the entry's name. */
  readonly slug: string
  readonly title: string
  readonly summary: string
  readonly cover: PostImage
  /** 1200×630 crop of the cover, for links shared on social networks. */
  readonly shareImage: PostImage
  readonly category: BlogCategoryName
  /** What the guide is about, in a few words, shown with the category. */
  readonly topic: string
  /**
   * The word of the social campaign that points to this guide. Kept for
   * the campaigns only; the blog never shows it.
   */
  readonly tiktokKeyword: string
  /** When the entry went up on the web, ISO 8601 with Lima's offset. */
  readonly publishedAt: string
  /** The day the social campaign points to this guide. */
  readonly tiktokDate: string
  readonly offer: PostOffer
  /** Shown first and large on the blog's index. */
  readonly featured?: boolean
  /**
   * Entries to suggest at the end, by their slug, in order. Only those of
   * the same category count; the rest of the three come from relatedPosts.
   */
  readonly related?: readonly string[]
  /** The same guide as a PDF, for those who want to keep it. */
  readonly pdfUrl?: string | undefined
  /** The guide itself, in the small part of Markdown that parsePostBody reads. */
  readonly body: string
  /** The last section, which leads to the Conversemos form. */
  readonly closing: {
    readonly heading: string
    readonly text: string
  }
}

export const postHref = (post: Pick<BlogPost, 'slug'>): `/blog/${string}` =>
  `/blog/${post.slug}`

export const findPost = (
  posts: readonly BlogPost[],
  slug: string,
): BlogPost | undefined => posts.find((post) => post.slug === slug)

export const categoryHref = (
  category: Pick<BlogCategory, 'slug'>,
): `/blog/${string}` => `/blog/${category.slug}`

export const findCategory = (slug: string): BlogCategory | undefined =>
  BLOG_CATEGORIES.find((category) => category.slug === slug)

/** The category an entry belongs to. */
export const categoryOf = (post: Pick<BlogPost, 'category'>): BlogCategory =>
  BLOG_CATEGORIES.find(({ name }) => name === post.category) ??
  BLOG_CATEGORIES[0]

/** The entries of a category, in the order of the blog. */
export const postsInCategory = (
  posts: readonly BlogPost[],
  category: Pick<BlogCategory, 'name'>,
): readonly BlogPost[] =>
  posts.filter((post) => post.category === category.name)

/** Words a person reads in a minute, to tell how long an entry takes. */
const WORDS_PER_MINUTE = 200

/** Minutes to read an entry: its title, summary and body, at least one. */
export const readingMinutes = (
  post: Pick<BlogPost, 'title' | 'summary' | 'body'>,
): number => {
  const words = [post.title, post.summary, post.body]
    .join(' ')
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}

/**
 * Up to `count` entries to read next: the ones the entry names first, then
 * those of the same topic, then the rest of its category, in the blog's
 * order. Never the entry itself, never another category.
 */
export const relatedPosts = (
  posts: readonly BlogPost[],
  post: BlogPost,
  count = 3,
): readonly BlogPost[] => {
  const candidates = posts.filter(
    (other) => other.slug !== post.slug && other.category === post.category,
  )
  const named = (post.related ?? [])
    .map((slug) => candidates.find((other) => other.slug === slug))
    .filter((other): other is BlogPost => other !== undefined)
  const sameTopic = candidates.filter((other) => other.topic === post.topic)
  return [...new Set([...named, ...sameTopic, ...candidates])].slice(0, count)
}

/**
 * The entry shown first on the index: the one marked as featured, or the
 * most recent.
 */
export const featuredPost = (
  posts: readonly BlogPost[],
): BlogPost | undefined =>
  posts.find((post) => post.featured) ??
  posts.toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0]
