import { saveDraftForReload, takeDraft } from './contactDraft'

const formWith = (fields: Record<string, string>): FormData => {
  const formData = new FormData()
  for (const [name, value] of Object.entries(fields)) formData.set(name, value)
  return formData
}

const blocked = (): never => {
  throw new Error('blocked')
}

const ANA = {
  name: 'Ana',
  contact: 'ana@correo.pe',
  service: 'software',
  body: 'Quiero una app',
}

describe('contact draft', () => {
  beforeEach(() => sessionStorage.clear())

  it('keeps the draft for one reload and gives it back once', () => {
    // Arrange
    const formData = formWith({ ...ANA, privacy: 'on' })

    // Act
    const reload = saveDraftForReload(formData, sessionStorage, 1_000_000)
    const first = takeDraft(sessionStorage)
    const second = takeDraft(sessionStorage)

    // Assert
    expect(reload).toBe(true)
    expect(first).toEqual(ANA)
    expect(second).toBeNull()
  })

  it('does not reload again right after a reload', () => {
    // Arrange
    saveDraftForReload(formWith(ANA), sessionStorage, 1_000_000)

    // Act
    const soon = saveDraftForReload(formWith(ANA), sessionStorage, 1_030_000)
    const later = saveDraftForReload(formWith(ANA), sessionStorage, 1_070_000)

    // Assert
    expect(soon).toBe(false)
    expect(later).toBe(true)
  })

  it('ignores a draft that is not one', () => {
    // Arrange
    sessionStorage.setItem('navike21:conversemos:borrador', '{"name":1}')

    // Act / Assert
    expect(takeDraft(sessionStorage)).toBeNull()
  })

  it('gives nothing back when the storage fails', () => {
    // Arrange
    const broken = {
      getItem: blocked,
      setItem: blocked,
      removeItem: blocked,
    }

    // Act / Assert
    expect(saveDraftForReload(formWith(ANA), broken)).toBe(false)
    expect(takeDraft(broken)).toBeNull()
  })
})
