import {
  formatSize,
  fromLimaInput,
  isConnectionNotice,
  limaLabel,
  problemMessages,
  studioUrl,
  toLimaInput,
} from './youtubeLabels'

describe('YouTube labels', () => {
  it('reads and writes datetime inputs in Lima time', () => {
    // Act
    const date = fromLimaInput('2027-01-09T19:00')

    // Assert
    expect(date.toISOString()).toBe('2027-01-10T00:00:00.000Z')
    expect(toLimaInput(date)).toBe('2027-01-09T19:00')
    expect(limaLabel(date)).toContain('9')
  })

  it('turns problems into messages for the form', () => {
    // Act
    const messages = problemMessages({
      title: 'REQUIRED',
      publishAt: 'TOO_SOON',
    })

    // Assert
    expect(messages).toEqual({
      title: 'Escribe un título.',
      publishAt: 'Elige una hora con al menos 15 minutos de margen.',
    })
  })

  it('formats sizes, Studio links and known notices', () => {
    // Act & Assert
    expect(formatSize(12.5 * 1024 * 1024)).toBe('12,5 MB')
    expect(formatSize(300)).toBe('1 KB')
    expect(studioUrl('a b')).toBe('https://studio.youtube.com/video/a%20b/edit')
    expect(isConnectionNotice('conectado')).toBe(true)
    expect(isConnectionNotice('toString')).toBe(false)
    expect(isConnectionNotice(['conectado'])).toBe(false)
  })
})
