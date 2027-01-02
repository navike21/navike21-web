import type { TemplateMailer } from '@shared/infrastructure/mail'

import { makeVideo, NOW } from '../testFixtures'
import { createVideoNotifier } from './videoNotifier'

const SCREEN = new URL('https://navike21.com/admin/youtube')

const makeNotifier = (inbox: string | null = 'equipo@navike21.com') => {
  const send = vi.fn<TemplateMailer['send']>(async () => true)
  const notifier = createVideoNotifier({
    mailer: { send },
    teamInbox: async () => inbox,
    screenUrl: SCREEN,
  })
  return { notifier, send }
}

describe('video notifier', () => {
  it('emails the person who scheduled the video', async () => {
    // Arrange
    const { notifier, send } = makeNotifier()

    // Act
    const sent = await notifier.notify({
      kind: 'retrying',
      video: makeVideo(),
      detail: 'quotaExceeded',
      nextAttemptAt: NOW,
    })

    // Assert
    expect(sent).toBe(true)
    expect(send).toHaveBeenCalledWith(
      'ivan@navike21.com',
      expect.objectContaining({
        subject: expect.stringContaining('lo reintento'),
      }),
    )
  })

  it('falls back to the team inbox and picks the template by kind', async () => {
    // Arrange
    const { notifier, send } = makeNotifier()
    const video = makeVideo({ ownerEmail: null })

    // Act
    await notifier.notify({ kind: 'failed', video, detail: 'invalidTitle' })
    await notifier.notify({ kind: 'reconnect', video })

    // Assert
    expect(
      send.mock.calls.map(([to, template]) => [to, template.title]),
    ).toEqual([
      ['equipo@navike21.com', 'El video no quedó programado'],
      ['equipo@navike21.com', 'Google pidió conectar el canal otra vez'],
    ])
  })

  it('reports false without a recipient or when sending fails', async () => {
    // Arrange
    const empty = makeNotifier(null)
    const failing = makeNotifier()
    failing.send.mockRejectedValueOnce(new Error('SMTP down'))
    const video = makeVideo({ ownerEmail: null })

    // Act
    const noRecipient = await empty.notifier.notify({
      kind: 'reconnect',
      video,
    })
    const smtpDown = await failing.notifier.notify({ kind: 'reconnect', video })

    // Assert
    expect(noRecipient).toBe(false)
    expect(smtpDown).toBe(false)
    expect(empty.send).not.toHaveBeenCalled()
  })
})
