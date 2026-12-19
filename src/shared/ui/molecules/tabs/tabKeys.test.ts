import { type TabItem, tabForKey } from './tabKeys'

const TABS: readonly TabItem[] = [
  { id: 'content', label: 'Contenido' },
  { id: 'seo', label: 'SEO', disabled: true },
  { id: 'gallery', label: 'Galería' },
  { id: 'history', label: 'Historial' },
]

describe('tabForKey', () => {
  it('moves with the arrows, skipping disabled tabs and wrapping around', () => {
    expect(tabForKey(TABS, 'content', 'ArrowRight')).toBe('gallery')
    expect(tabForKey(TABS, 'gallery', 'ArrowLeft')).toBe('content')
    expect(tabForKey(TABS, 'history', 'ArrowRight')).toBe('content')
    expect(tabForKey(TABS, 'content', 'ArrowLeft')).toBe('history')
  })

  it('jumps to the ends with Home and End and ignores other keys', () => {
    expect(tabForKey(TABS, 'gallery', 'Home')).toBe('content')
    expect(tabForKey(TABS, 'content', 'End')).toBe('history')
    expect(tabForKey(TABS, 'content', 'Enter')).toBeUndefined()
  })

  it('finds nothing when every tab is disabled', () => {
    const off = TABS.map((tab) => ({ ...tab, disabled: true }))
    expect(tabForKey(off, 'content', 'ArrowRight')).toBeUndefined()
    expect(tabForKey(off, 'content', 'Home')).toBeUndefined()
  })
})
