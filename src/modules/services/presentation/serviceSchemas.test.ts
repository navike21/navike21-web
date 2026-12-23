import { WEB_CONTENT } from '../testFixtures'
import { serviceContentSchema } from './serviceSchemas'

describe('serviceContentSchema', () => {
  it('accepts a full service and drops blank key points', () => {
    const parsed = serviceContentSchema.parse({
      ...WEB_CONTENT,
      imageMediaId: null,
      keyPoints: [...WEB_CONTENT.keyPoints, '  '],
    })
    expect(parsed.keyPoints).toHaveLength(3)
  })

  it('explains what is wrong in Spanish', () => {
    const result = serviceContentSchema.safeParse({
      ...WEB_CONTENT,
      imageMediaId: null,
      name: '',
      slug: 'Con Espacios',
      keyPoints: ['Uno'],
    })
    expect(result.success).toBe(false)
    const messages = result.error?.issues.map((issue) => issue.message) ?? []
    expect(messages).toContain('Nombre: no puede quedar vacío.')
    expect(messages).toContain(
      'Dirección web: usa solo minúsculas, números y guiones.',
    )
    expect(messages).toContain('Puntos clave: escribe entre 3 y 6.')
  })

  it('refuses an image id that is not a uuid', () => {
    expect(
      serviceContentSchema.safeParse({ ...WEB_CONTENT, imageMediaId: 'x' })
        .success,
    ).toBe(false)
  })
})
