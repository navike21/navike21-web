import type {
  ItemTone,
  PostBlock,
  PostImage,
  PostItem,
  PostSection,
} from './post'

/** The illustrations of the guides are 3:4, 1200 px wide. */
const BODY_IMAGE_SIZE = { width: 1200, height: 1600 } as const

type ListKind = 'steps' | 'terms' | 'checklist'

type Line =
  | { readonly kind: 'heading'; readonly text: string }
  | { readonly kind: 'image'; readonly image: PostImage }
  | { readonly kind: 'item'; readonly list: ListKind; readonly item: PostItem }
  | { readonly kind: 'note' | 'text'; readonly text: string }

const item = (list: ListKind, text: string, lead?: string): Line => ({
  kind: 'item',
  list,
  item: lead === undefined ? { text } : { lead, text },
})

/** The words that give a pair its tone, written at its end as `{bien}`. */
const TONE_WORDS: Readonly<Record<string, ItemTone>> = {
  bien: 'good',
  regular: 'fair',
  mal: 'poor',
}

/** A label and meaning pair, with its tone when it ends in one. */
const pair = (lead: string, raw: string): Line => {
  const marked = Object.entries(TONE_WORDS).find(([word]) =>
    raw.endsWith(`{${word}}`),
  )
  if (!marked) return { kind: 'item', list: 'terms', item: { lead, text: raw } }
  const [word, tone] = marked
  const text = raw.slice(0, -`{${word}}`.length).trimEnd()
  return { kind: 'item', list: 'terms', item: { lead, text, tone } }
}

/** Each kind of line the body may hold, tried in this order. */
const PATTERNS: readonly {
  readonly pattern: RegExp
  readonly read: (match: readonly string[]) => Line
}[] = [
  {
    pattern: /^## (.+)$/,
    read: ([, text = '']) => ({ kind: 'heading', text }),
  },
  {
    pattern: /^!\[(.+)\]\((.+)\)$/,
    read: ([, alt = '', url = '']) => ({
      kind: 'image',
      image: { url, alt, ...BODY_IMAGE_SIZE },
    }),
  },
  {
    pattern: /^\d+\. \*\*(.+?)\*\* (.+)$/,
    read: ([, lead, text = '']) => item('steps', text, lead),
  },
  {
    pattern: /^- \[ \] (.+)$/,
    read: ([, text = '']) => item('checklist', text),
  },
  {
    pattern: /^- \*\*(.+?)\*\* (.+)$/,
    read: ([, lead = '', text = '']) => pair(lead, text),
  },
  { pattern: /^> (.+)$/, read: ([, text = '']) => ({ kind: 'note', text }) },
]

const readLine = (line: string): Line => {
  for (const { pattern, read } of PATTERNS) {
    const match = pattern.exec(line)
    if (match) return read(match)
  }
  return { kind: 'text', text: line }
}

type Draft = {
  heading: string
  image?: PostImage
  intro?: string
  blocks: PostBlock[]
}

/** Adds an item to the list just above it when it is of its kind. */
const addItem = (draft: Draft, line: Extract<Line, { kind: 'item' }>): void => {
  const last = draft.blocks.at(-1)
  if (last?.kind === line.list && 'items' in last) {
    draft.blocks[draft.blocks.length - 1] = {
      kind: line.list,
      items: [...last.items, line.item],
    }
  } else {
    draft.blocks.push({ kind: line.list, items: [line.item] })
  }
}

const addToSection = (
  draft: Draft,
  line: Exclude<Line, { kind: 'heading' }>,
): void => {
  if (line.kind === 'image') draft.image = line.image
  else if (line.kind === 'item') addItem(draft, line)
  else if (
    line.kind === 'text' &&
    draft.blocks.length === 0 &&
    draft.intro === undefined
  )
    draft.intro = line.text
  else draft.blocks.push({ kind: line.kind, text: line.text })
}

const toSection = ({ heading, image, intro, blocks }: Draft): PostSection => ({
  heading,
  ...(image ? { image } : {}),
  ...(intro === undefined ? {} : { intro }),
  blocks,
})

/**
 * Reads the body of an entry, written in the small part of Markdown the
 * guides use: `## ` starts a section, then an image, an intro line,
 * numbered steps with a bold title, `- **label** text` pairs (ending in
 * `{bien}`, `{regular}` or `{mal}` to give them a tone), `- [ ]`
 * boxes and `> ` notes. Anything before the first section is left out.
 */
export const parsePostBody = (body: string): readonly PostSection[] => {
  const sections: Draft[] = []
  for (const raw of body.split('\n')) {
    const text = raw.trim()
    if (text === '') continue
    const line = readLine(text)
    const current = sections.at(-1)
    if (line.kind === 'heading')
      sections.push({ heading: line.text, blocks: [] })
    else if (current) addToSection(current, line)
  }
  return sections.map(toSection)
}
