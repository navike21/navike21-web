import { withEmailUtm } from './utm'

describe('withEmailUtm', () => {
  it('adds the email source, medium and campaign and keeps the page', () => {
    // Arrange
    const url = new URL('https://navike21.com/proyectos?tipo=web#casos')

    // Act
    const tagged = withEmailUtm(url, 'aviso-apertura')

    // Assert
    expect(tagged.href).toBe(
      'https://navike21.com/proyectos?tipo=web&utm_source=navike21&utm_medium=email&utm_campaign=aviso-apertura#casos',
    )
    expect(url.search).toBe('?tipo=web')
  })
})
