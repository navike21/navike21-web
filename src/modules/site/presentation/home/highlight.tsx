import { Fragment } from 'react'

type TextPart = { readonly text: string; readonly highlighted: boolean }

/**
 * Splits a title around the phrases drawn with the brand gradient. A phrase
 * that is no longer in the text (someone rewrote the title in the gestor)
 * is simply not highlighted.
 */
export const highlightParts = (
  text: string,
  phrases: readonly string[],
): readonly TextPart[] => {
  const found = phrases
    .filter((phrase) => phrase !== '')
    .map((phrase) => ({ phrase, at: text.indexOf(phrase) }))
    .filter(({ at }) => at >= 0)
    .toSorted((a, b) => a.at - b.at)

  const parts: TextPart[] = []
  let cursor = 0
  for (const { phrase, at } of found) {
    if (at < cursor) continue
    if (at > cursor)
      parts.push({ text: text.slice(cursor, at), highlighted: false })
    parts.push({ text: phrase, highlighted: true })
    cursor = at + phrase.length
  }
  if (cursor < text.length)
    parts.push({ text: text.slice(cursor), highlighted: false })
  return parts
}

type HighlightedTextProps = {
  readonly text: string
  readonly phrases: readonly string[]
  /** Wraps every word so the scroll can light them up one by one. */
  readonly byWord?: boolean
  /** Deep gradient for light backgrounds. */
  readonly tone?: 'dark' | 'light'
}

const Words = ({
  text,
  className,
}: {
  readonly text: string
  readonly className: string | undefined
}) =>
  text.split(/(\s+)/).map((chunk, index) =>
    chunk.trim() === '' ? (
      // oxlint-disable-next-line react/no-array-index-key -- spaces have no identity
      <Fragment key={index}>{chunk}</Fragment>
    ) : (
      // oxlint-disable-next-line react/no-array-index-key -- the order of words is the identity
      <span key={index} data-word="" className={className}>
        {chunk}
      </span>
    ),
  )

/** A title with some words in the brand gradient. */
export const HighlightedText = ({
  text,
  phrases,
  byWord = false,
  tone = 'dark',
}: HighlightedTextProps) =>
  highlightParts(text, phrases).map((part, index) => {
    const gradient =
      tone === 'dark' ? 'text-gradient-luminous' : 'text-gradient-deep'
    const className = part.highlighted ? gradient : undefined
    const content = byWord ? (
      <Words text={part.text} className={className} />
    ) : (
      part.text
    )
    return part.highlighted && !byWord ? (
      // oxlint-disable-next-line react/no-array-index-key -- parts keep their order
      <span key={index} className={className}>
        {content}
      </span>
    ) : (
      // oxlint-disable-next-line react/no-array-index-key -- parts keep their order
      <Fragment key={index}>{content}</Fragment>
    )
  })
