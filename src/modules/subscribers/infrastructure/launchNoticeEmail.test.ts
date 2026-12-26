import type { TemplateMailer } from '@shared/infrastructure/mail'

import { createLaunchNoticeSender } from './launchNoticeEmail'

const SITE = new URL('https://navike21.com/')

describe('createLaunchNoticeSender', () => {
  it('sends one email to the person, greeting them by name', async () => {
    // Arrange
    const send = vi.fn<TemplateMailer['send']>(async () => true)
    const sender = createLaunchNoticeSender({ send }, SITE)

    // Act
    const sent = await sender.send({
      id: 'a',
      email: 'luis@correo.com',
      name: 'Luis Rojas',
    })

    // Assert
    expect(sent).toBe(true)
    const [to, template] = send.mock.calls[0] ?? []
    expect(to).toBe('luis@correo.com')
    expect(template?.subject).toBe('navike21.com ya está abierta')
    expect(template?.blocks[0]).toEqual(
      expect.objectContaining({
        items: expect.arrayContaining(['Hola, Luis.']),
      }),
    )
  })

  it('says a plain hello when there is no name', async () => {
    // Arrange
    const send = vi.fn<TemplateMailer['send']>(async () => false)
    const sender = createLaunchNoticeSender({ send }, SITE)

    // Act
    const sent = await sender.send({
      id: 'b',
      email: 'ana@gmail.com',
      name: null,
    })

    // Assert
    expect(sent).toBe(false)
    expect(send.mock.calls[0]?.[1].blocks[0]).toEqual(
      expect.objectContaining({ items: expect.arrayContaining(['Hola.']) }),
    )
  })
})
