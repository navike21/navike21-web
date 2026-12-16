import { formatLimaDateTime } from '../emailLayout'

/** First name only, so a long full name still reads naturally. */
export const firstName = (name: string): string =>
  name.trim().split(/\s+/)[0] ?? ''

export const greeting = (name?: string): string => {
  const first = name ? firstName(name) : ''
  return first ? `Hola, ${first}.` : 'Hola.'
}

export const limaDateTime = (date: Date): string =>
  `${formatLimaDateTime(date)} (hora de Lima)`
