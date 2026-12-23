export const TESTIMONIAL_STATUSES = ['draft', 'published'] as const
export type TestimonialStatus = (typeof TESTIMONIAL_STATUSES)[number]

export const TESTIMONIAL_LIMITS = {
  quote: 280,
  authorName: 60,
  authorRole: 60,
  company: 60,
} as const

/** Everything an editor writes about a testimonial. */
export type TestimonialContent = {
  readonly quote: string
  readonly authorName: string
  readonly authorRole: string
  readonly company: string
  /** Only published testimonials reach the site. */
  readonly status: TestimonialStatus
}

export type Testimonial = TestimonialContent & {
  readonly id: string
  readonly position: number
  readonly updatedAt: Date
}

export const contentOfTestimonial = (
  testimonial: Testimonial,
): TestimonialContent => ({
  quote: testimonial.quote,
  authorName: testimonial.authorName,
  authorRole: testimonial.authorRole,
  company: testimonial.company,
  status: testimonial.status,
})

const OPENING_MARKS = new Set(['«', '"', '“'])
const CLOSING_MARKS = new Set(['»', '"', '”'])

/** Typed quotes («…» or "…") are stored bare: the site adds its own. */
const withoutQuoteMarks = (text: string): string => {
  let start = 0
  let end = text.length
  while (start < end && OPENING_MARKS.has(text.charAt(start))) start += 1
  while (end > start && CLOSING_MARKS.has(text.charAt(end - 1))) end -= 1
  return text.slice(start, end)
}

export const tidyTestimonial = (
  content: TestimonialContent,
): TestimonialContent => ({
  quote: withoutQuoteMarks(content.quote.trim()).trim(),
  authorName: content.authorName.trim(),
  authorRole: content.authorRole.trim(),
  company: content.company.trim(),
  status: content.status,
})

/** "Rosa Campos · Gerenta · Tentaciones Gourmet", leaving out what is blank. */
export const authorLine = (content: TestimonialContent): string =>
  [content.authorName, content.authorRole, content.company]
    .filter((part) => part !== '')
    .join(' · ')
