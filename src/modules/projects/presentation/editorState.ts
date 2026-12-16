import {
  slugify,
  type ProjectContent,
  type ProjectSection,
  type SectionKind,
} from '../domain/project'

/** The editor keeps the site address as typed; the server turns '' into null. */
export type EditorContent = Omit<ProjectContent, 'siteUrl'> & {
  readonly siteUrl: string
}

export const toEditorContent = (content: ProjectContent): EditorContent => ({
  ...content,
  siteUrl: content.siteUrl ?? '',
})

const NEW_SECTIONS: Record<SectionKind, (id: string) => ProjectSection> = {
  challenge: (id) => ({ id, kind: 'challenge', title: '', body: '' }),
  solution: (id) => ({
    id,
    kind: 'solution',
    title: '',
    body: '',
    mediaId: null,
  }),
  results: (id) => ({
    id,
    kind: 'results',
    title: '',
    note: '',
    items: [{ value: '', label: '' }],
  }),
  quote: (id) => ({ id, kind: 'quote', quote: '', author: '', role: '' }),
}

export const newSection = (kind: SectionKind, id: string): ProjectSection =>
  NEW_SECTIONS[kind](id)

export const moveItem = <TItem>(
  items: readonly TItem[],
  from: number,
  to: number,
): readonly TItem[] => {
  if (to < 0 || to >= items.length) return items
  const next = [...items]
  const [moved] = next.splice(from, 1)
  if (moved !== undefined) next.splice(to, 0, moved)
  return next
}

/** The slug follows the title until someone edits it or the project is published. */
export const withTitle = (
  content: EditorContent,
  title: string,
  slugFollowsTitle: boolean,
): EditorContent => ({
  ...content,
  title,
  slug: slugFollowsTitle ? slugify(title) || content.slug : content.slug,
})

export const sectionPreview = (section: ProjectSection): string => {
  if (section.kind === 'results') {
    return section.items
      .filter((item) => item.value !== '')
      .map((item) => `${item.value} ${item.label}`)
      .join(' · ')
  }
  if (section.kind === 'quote') {
    return section.quote === '' ? '' : `«${section.quote}»`
  }
  return section.body
}

export const sectionTitle = (section: ProjectSection): string =>
  section.kind === 'quote' ? section.author : section.title

export const yearOptions = (now: Date): readonly number[] => {
  const last = now.getFullYear() + 1
  return Array.from({ length: last - 1999 }, (_, index) => last - index)
}
