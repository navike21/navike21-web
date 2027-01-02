import { renderEmail } from '../emailLayout'
import {
  youtubeFailedEmail,
  youtubeReconnectEmail,
  youtubeRetryingEmail,
} from './youtubeEmails'

const VIDEO = {
  title: 'Short de enero',
  publishAt: new Date('2027-01-10T00:00:00Z'),
}
const LINKS = { screenUrl: new URL('https://navike21.com/admin/youtube') }
const SITE = new URL('https://navike21.com')

describe('YouTube emails', () => {
  it('announces a retry with the next attempt and the answer of YouTube', () => {
    // Act
    const email = renderEmail(
      youtubeRetryingEmail(
        {
          ...VIDEO,
          detail: 'quotaExceeded',
          nextAttemptAt: new Date('2027-01-09T15:00:00Z'),
        },
        LINKS,
      ),
      SITE,
    )

    // Assert
    expect(email.subject).toBe(
      'No se pudo subir «Short de enero» a YouTube; lo reintento',
    )
    expect(email.text).toContain('quotaExceeded')
    expect(email.text).toContain('Próximo intento')
    expect(email.text).toContain('hora de Lima')
  })

  it('points a final failure to YouTube Studio', () => {
    // Act
    const email = renderEmail(
      youtubeFailedEmail({ ...VIDEO, detail: 'invalidTitle' }, LINKS),
      SITE,
    )

    // Assert
    expect(email.subject).toContain('no quedó programado')
    expect(email.html).toContain('https://studio.youtube.com/')
    expect(email.html).toContain('https://navike21.com/admin/youtube')
  })

  it('asks to connect the channel again', () => {
    // Act
    const email = renderEmail(youtubeReconnectEmail(VIDEO, LINKS), SITE)

    // Assert
    expect(email.subject).toBe(
      'Conecta otra vez el canal de YouTube en el gestor',
    )
    expect(email.text).toContain('Short de enero')
  })
})
