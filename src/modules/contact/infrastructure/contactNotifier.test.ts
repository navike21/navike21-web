import type { TemplateMailer } from '@shared/infrastructure/mail'

import type { ContactMessage } from '../domain/message'
import { createContactNotifier } from './contactNotifier'

const AT = new Date('2026-12-19T14:24:00Z')

const MESSAGE: ContactMessage = {
  id: 'message-1',
  name: 'María Ríos',
  email: 'maria@gmail.com',
  phone: null,
  services: ['web'],
  body: 'Quiero vender por internet.',
  page: '/',
  status: 'new',
  autoReplySent: false,
  privacyAcceptedAt: AT,
  createdAt: AT,
  updatedAt: AT,
}

const setup = (teamInbox: string | null) => {
  const send = vi.fn<TemplateMailer['send']>(async () => true)
  const notifier = createContactNotifier({
    mailer: { send },
    teamInbox: async () => teamInbox,
    inboxUrl: (id) => new URL(`https://navike21.com/admin/mensajes?id=${id}`),
    whatsappUrl: async () => new URL('https://wa.me/51991400860'),
    projectsUrl: new URL('https://navike21.com/proyectos'),
  })
  return { send, notifier }
}

describe('contact notifier', () => {
  it('sends the team notice with a reply going to the person', async () => {
    // Arrange
    const { send, notifier } = setup('ivan@navike21.com')

    // Act
    const sent = await notifier.notifyTeam(MESSAGE)

    // Assert
    expect(sent).toBe(true)
    expect(send).toHaveBeenCalledWith(
      'ivan@navike21.com',
      expect.objectContaining({
        subject: 'Nuevo mensaje de María Ríos · Web y e-commerce',
      }),
      { replyTo: 'maria@gmail.com' },
    )
  })

  it('leaves out the service when the person was unsure and had only a phone', async () => {
    // Arrange
    const { send, notifier } = setup('ivan@navike21.com')

    // Act
    await notifier.notifyTeam({
      ...MESSAGE,
      email: null,
      phone: '+51987654321',
      services: ['unsure'],
    })

    // Assert
    expect(send).toHaveBeenCalledWith(
      'ivan@navike21.com',
      expect.objectContaining({ subject: 'Nuevo mensaje de María Ríos' }),
      {},
    )
  })

  it('skips the notice when no team inbox is configured', async () => {
    // Arrange
    const { send, notifier } = setup(null)

    // Act
    const sent = await notifier.notifyTeam(MESSAGE)

    // Assert
    expect(sent).toBe(false)
    expect(send).not.toHaveBeenCalled()
  })

  it('confirms receipt to the person who wrote', async () => {
    // Arrange
    const { send, notifier } = setup('ivan@navike21.com')

    // Act
    await notifier.sendAutoReply({ ...MESSAGE, email: 'maria@gmail.com' })

    // Assert
    expect(send).toHaveBeenCalledWith(
      'maria@gmail.com',
      expect.objectContaining({ subject: 'Recibimos tu mensaje, María' }),
    )
  })
})
