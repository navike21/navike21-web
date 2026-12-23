import {
  SERVICE_LIMITS as LIMITS,
  type ServiceContent,
  type ServiceInclude,
} from '../domain/service'

/** The editor moves items around, so each one carries a stable id. */
type EditorItem<Value> = { readonly id: string; readonly value: Value }

export type EditorContent = Omit<ServiceContent, 'keyPoints' | 'includes'> & {
  readonly keyPoints: readonly EditorItem<string>[]
  readonly includes: readonly EditorItem<ServiceInclude>[]
}

let counter = 0
export const newItemId = (): string => {
  counter += 1
  return `item-${counter}`
}

export const toEditorContent = (content: ServiceContent): EditorContent => ({
  ...content,
  keyPoints: content.keyPoints.map((value) => ({ id: newItemId(), value })),
  includes: content.includes.map((value) => ({ id: newItemId(), value })),
})

export const fromEditorContent = (content: EditorContent): ServiceContent => ({
  ...content,
  keyPoints: content.keyPoints.map((item) => item.value),
  includes: content.includes.map((item) => item.value),
})

export const moveItem = <Item>(
  items: readonly Item[],
  from: number,
  to: number,
): readonly Item[] => {
  if (to < 0 || to >= items.length || from === to) return items
  const next = [...items]
  const [moved] = next.splice(from, 1)
  if (moved === undefined) return items
  next.splice(to, 0, moved)
  return next
}

export const canAddKeyPoint = (content: EditorContent): boolean =>
  content.keyPoints.length < LIMITS.maxKeyPoints

export const canAddInclude = (content: EditorContent): boolean =>
  content.includes.length < LIMITS.maxIncludes
