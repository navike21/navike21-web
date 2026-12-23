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

/** The words and spaces of a text, each with where it starts. */
export const tokensOf = (
  text: string,
): readonly { readonly text: string; readonly at: number }[] => {
  const tokens: { text: string; at: number }[] = []
  for (const match of text.matchAll(/\s+|\S+/g))
    tokens.push({ text: match[0], at: match.index })
  return tokens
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
  tokensOf(text).map((token) =>
    token.text.trim() === '' ? (
      <Fragment key={`s${token.at}`}>{token.text}</Fragment>
    ) : (
      <span key={`w${token.at}`} data-word="" className={className}>
        {token.text}
      </span>
    ),
  )

/** A title with some words in the brand gradient. */
export const HighlightedText = ({
  text,
  phrases,
  byWord = false,
  tone = 'dark',
}: HighlightedTextProps) => {
  const gradient =
    tone === 'dark' ? 'text-gradient-luminous' : 'text-gradient-deep'
  let at = 0
  return highlightParts(text, phrases).map((part) => {
    const key = `${at}`
    at += part.text.length
    const className = part.highlighted ? gradient : undefined
    if (byWord)
      return (
        <Fragment key={key}>
          <Words text={part.text} className={className} />
        </Fragment>
      )
    return part.highlighted ? (
      <span key={key} className={className}>
        {part.text}
      </span>
    ) : (
      <Fragment key={key}>{part.text}</Fragment>
    )
  })
}
