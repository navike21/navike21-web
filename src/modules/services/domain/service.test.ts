import { WEB_CONTENT } from '../testFixtures'
import {
  checkService,
  isServiceKey,
  serviceNumber,
  servicePath,
  tidyContent,
} from './service'

describe('service domain', () => {
  it('drops blank key points and includes and trims the text', () => {
    const tidy = tidyContent({
      ...WEB_CONTENT,
      name: '  Web  ',
      keyPoints: ['  Uno ', '', 'Dos', '   ', 'Tres'],
      includes: [
        { title: ' Diseño ', description: ' Hecho ' },
        { title: '  ', description: 'sin título' },
      ],
    })
    expect(tidy.name).toBe('Web')
    expect(tidy.keyPoints).toEqual(['Uno', 'Dos', 'Tres'])
    expect(tidy.includes).toEqual([{ title: 'Diseño', description: 'Hecho' }])
  })

  it('asks for 3 to 6 key points', () => {
    expect(checkService(WEB_CONTENT).ok).toBe(true)
    expect(checkService({ ...WEB_CONTENT, keyPoints: ['a', 'b'] })).toEqual({
      ok: false,
      error: { code: 'KEY_POINTS_COUNT' },
    })
    expect(
      checkService({ ...WEB_CONTENT, keyPoints: Array(7).fill('x') }).ok,
    ).toBe(false)
  })

  it('builds the number, the address and checks keys', () => {
    expect(serviceNumber(3)).toBe('03')
    expect(servicePath('web-y-ecommerce')).toBe('/servicios/web-y-ecommerce')
    expect(isServiceKey('brand')).toBe(true)
    expect(isServiceKey('seo')).toBe(false)
    expect(isServiceKey(undefined)).toBe(false)
  })
})
