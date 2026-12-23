import { WEB_CONTENT } from '../testFixtures'
import {
  canAddKeyPoint,
  fromEditorContent,
  moveItem,
  toEditorContent,
} from './editorState'

describe('service editor state', () => {
  it('round-trips the content through the editor items', () => {
    const editor = toEditorContent(WEB_CONTENT)
    expect(new Set(editor.keyPoints.map((item) => item.id)).size).toBe(3)
    expect(fromEditorContent(editor)).toEqual(WEB_CONTENT)
  })

  it('moves an item and ignores moves out of range', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b'])
  })

  it('stops adding key points at six', () => {
    const editor = toEditorContent({
      ...WEB_CONTENT,
      keyPoints: Array.from({ length: 6 }, (_, index) => `p${index}`),
    })
    expect(canAddKeyPoint(editor)).toBe(false)
  })
})
