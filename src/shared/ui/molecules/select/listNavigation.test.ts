import {
  findEnabled,
  firstEnabled,
  lastEnabled,
  matchTypeahead,
  moveActive,
} from './listNavigation'

const OPTIONS = [
  { label: 'Todas las categorías', disabled: true },
  { label: 'Sitio web' },
  { label: 'Tienda en línea' },
  { label: 'Tiempo real', disabled: true },
  { label: 'Identidad de marca' },
]

describe('list navigation', () => {
  it('finds the first and last enabled options', () => {
    // Arrange
    const options = OPTIONS

    // Act
    const first = firstEnabled(options)
    const last = lastEnabled(options)

    // Assert
    expect(first).toBe(1)
    expect(last).toBe(4)
  })

  it('returns -1 when no option is enabled', () => {
    // Arrange
    const options = [{ label: 'Nada', disabled: true }]

    // Act
    const index = findEnabled(options, 0, 1)

    // Assert
    expect(index).toBe(-1)
  })

  it('skips disabled options and stays put at the ends', () => {
    // Arrange
    const options = OPTIONS

    // Act
    const down = moveActive(options, 2, 1)
    const up = moveActive(options, 1, -1)

    // Assert
    expect(down).toBe(4)
    expect(up).toBe(1)
  })

  it('matches typed letters after the active option and wraps around', () => {
    // Arrange
    const options = OPTIONS

    // Act
    const single = matchTypeahead(options, 'i', 4)
    const accented = matchTypeahead(options, 'TIENDA', 2)
    const none = matchTypeahead(options, 'z', 1)

    // Assert
    expect(single).toBe(4)
    expect(accented).toBe(2)
    expect(none).toBe(-1)
  })
})
