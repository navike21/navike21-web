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

/** One part of a section's body. */
export type PostBlock =
  /** Numbered steps, each with a bold title and its text. */
  | {
      readonly kind: 'steps'
      readonly items: readonly {
        readonly title: string
        readonly text: string
      }[]
    }
  /** A short list of a label and its meaning, such as score ranges. */
  | {
      readonly kind: 'terms'
      readonly items: readonly {
        readonly label: string
        readonly text: string
      }[]
    }
  /** Boxes the reader ticks in their head. */
  | { readonly kind: 'checklist'; readonly items: readonly string[] }
  /** A highlighted note that closes the section. */
  | { readonly kind: 'note'; readonly text: string }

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
  /** The word people comment on TikTok to get this guide. */
  readonly tiktokKeyword: string
  /** When the entry went up on the web, ISO 8601 with Lima's offset. */
  readonly publishedAt: string
  /** The day of the TikTok that asks for the word. */
  readonly tiktokDate: string
  readonly offer: PostOffer
  /** The same guide as a PDF, for those who want to keep it. */
  readonly pdfUrl?: string | undefined
  readonly sections: readonly PostSection[]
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
