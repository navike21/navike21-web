import { parsePostBody } from './postBody'
import { BLOG_POSTS } from './posts'

describe('parsePostBody', () => {
  it('reads sections with their image, intro and every kind of block', () => {
    // Arrange
    const body = `
Texto antes de la primera sección.

## Paso 1: mide

![Una laptop con un velocímetro.](/blog/img/web-2.jpg)

Es gratis.

1. **Entra.** Desde el celular.
2. **Pega la dirección.** Y toca Analizar.

- **90 a 100:** Bien. {bien}
- **0 a 49:** Lenta.

> Empieza por las imágenes.

Un párrafo más.

## Revisa

- [ ] Imágenes pesadas.
- [ ] Banner lento.
`

    // Act
    const sections = parsePostBody(body)

    // Assert
    expect(sections).toEqual([
      {
        heading: 'Paso 1: mide',
        image: {
          url: '/blog/img/web-2.jpg',
          alt: 'Una laptop con un velocímetro.',
          width: 1200,
          height: 1600,
        },
        intro: 'Es gratis.',
        blocks: [
          {
            kind: 'steps',
            items: [
              { lead: 'Entra.', text: 'Desde el celular.' },
              { lead: 'Pega la dirección.', text: 'Y toca Analizar.' },
            ],
          },
          {
            kind: 'terms',
            items: [
              { lead: '90 a 100:', text: 'Bien.', tone: 'good' },
              { lead: '0 a 49:', text: 'Lenta.' },
            ],
          },
          { kind: 'note', text: 'Empieza por las imágenes.' },
          { kind: 'text', text: 'Un párrafo más.' },
        ],
      },
      {
        heading: 'Revisa',
        blocks: [
          {
            kind: 'checklist',
            items: [{ text: 'Imágenes pesadas.' }, { text: 'Banner lento.' }],
          },
        ],
      },
    ])
  })

  it('reads every guide into sections that all hold something', () => {
    // Arrange
    const bodies = BLOG_POSTS.map((post) => post.body)

    // Act
    const parsed = bodies.map(parsePostBody)

    // Assert
    expect(parsed.map((sections) => sections.length)).toEqual([
      4, 4, 4, 3, 3, 3,
    ])
    expect(parsed.flat().every((section) => section.blocks.length > 0)).toBe(
      true,
    )
    expect(
      parsed
        .flat()
        .flatMap((section) => section.blocks)
        .some((block) => block.kind === 'text'),
    ).toBe(false)
  })
})
