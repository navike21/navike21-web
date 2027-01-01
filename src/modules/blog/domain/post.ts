/**
 * A blog entry of navike21.com. Phase 1 keeps the entries in code; phase 2
 * moves them to the gestor with these same fields, so the content is copied,
 * not rewritten.
 */

/** The base of the blog: the index, and the address every entry hangs from. */
export const BLOG_PATH = '/blog'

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

/** A line of a list: an optional bold lead, such as a step's title, and its text. */
export type PostItem = { readonly lead?: string; readonly text: string }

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
  readonly category: 'Guías'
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
