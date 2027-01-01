import { type BlogPost, readingMinutes } from './post'

/** Short months in Spanish, with no dot: 1 ene 2027. */
const MONTHS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'set',
  'oct',
  'nov',
  'dic',
] as const

const LIMA_DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Lima',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

/** The day an entry went up, in Lima: «1 ene 2027». */
export const publishedLabel = (post: Pick<BlogPost, 'publishedAt'>): string => {
  const parts = LIMA_DATE.formatToParts(new Date(post.publishedAt))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value)
  return `${part('day')} ${MONTHS[part('month') - 1]} ${part('year')}`
}

/** «2 min de lectura». */
export const readingLabel = (
  post: Pick<BlogPost, 'title' | 'summary' | 'body'>,
): string => `${readingMinutes(post)} min de lectura`

/**
 * The address of a section inside an entry, from its heading:
 * «Paso 1: mide» → paso-1-mide.
 */
export const sectionId = (heading: string): string =>
  heading
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
