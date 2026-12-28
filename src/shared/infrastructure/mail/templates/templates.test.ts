import {
  contactAutoReplyEmail,
  contactNotificationEmail,
  invitationEmail,
  emailChangeConfirmEmail,
  emailChangedNoticeEmail,
  passwordChangedEmail,
  passwordResetEmail,
  launchNoticeEmail,
  subscriptionConfirmEmail,
  subscriptionWelcomeEmail,
  type ContactMessage,
} from '.'
import type { EmailTemplate } from '../emailLayout'
import { firstName, greeting } from './greeting'

const AT = new Date('2026-12-15T01:30:00Z')
const LINK = new URL('https://navike21.com/enlace')

const detailsOf = (template: EmailTemplate) =>
  template.blocks.flatMap((block) =>
    block.kind === 'details' ? block.rows : [],
  )

const contact: ContactMessage = {
  name: 'María Pérez',
  email: 'maria@correo.com',
  phone: '+51 987 654 321',
  service: 'Web y e-commerce',
  message:
    'Hola, quisiera cotizar una tienda en línea para mi marca de ropa. Tenemos unos 120 productos y necesitamos pagos con tarjeta y Yape.',
  receivedAt: AT,
}

describe('email templates', () => {
  describe('greeting', () => {
    it('uses the first name only', () => {
      // Arrange
      const name = '  José Iván Chapoñán '

      // Act
      const result = greeting(name)

      // Assert
      expect(result).toBe('Hola, José.')
    })

    it('says hello without a name when there is none', () => {
      // Arrange
      const name = undefined

      // Act
      const result = greeting(name)

      // Assert
      expect(result).toBe('Hola.')
      expect(greeting('   ')).toBe('Hola.')
      expect(firstName('')).toBe('')
    })
  })

  describe('passwordResetEmail', () => {
    it('shows the account and the expiry in Lima time without a double period', () => {
      // Arrange
      const input = {
        name: 'Ana',
        email: 'ana@navike21.com',
        link: LINK,
        expiresAt: AT,
      }

      // Act
      const template = passwordResetEmail(input)

      // Assert
      expect(detailsOf(template)).toEqual([
        { label: 'Cuenta', value: 'ana@navike21.com' },
        {
          label: 'Vence',
          value: expect.stringMatching(
            /^14 de diciembre de 2026.*\(hora de Lima\)$/,
          ),
        },
      ])
      expect(JSON.stringify(template)).not.toContain('..')
    })
  })

  describe('invitationEmail', () => {
    it('names the inviter in the subject and the footer', () => {
      // Arrange
      const input = {
        name: 'Marco Paz',
        email: 'marco@navike21.com',
        invitedBy: 'José Iván',
        roleLabel: 'Editor',
        link: LINK,
        expiresAt: AT,
      }

      // Act
      const template = invitationEmail(input)

      // Assert
      expect(template.subject).toBe('José Iván te invitó al gestor de navike21')
      expect(template.footer.reason).toContain('José Iván te invitó')
      expect(detailsOf(template)).toContainEqual({
        label: 'Rol',
        value: 'Editor',
      })
    })
  })

  describe('passwordChangedEmail', () => {
    it('warns the owner and offers to recover the account', () => {
      // Arrange
      const input = {
        name: 'Ana',
        email: 'ana@navike21.com',
        changedAt: AT,
        recoverUrl: LINK,
      }

      // Act
      const template = passwordChangedEmail(input)

      // Assert
      expect(template.blocks).toContainEqual(
        expect.objectContaining({ kind: 'note', tone: 'alert' }),
      )
      expect(template.blocks).toContainEqual(
        expect.objectContaining({ kind: 'button', variant: 'secondary' }),
      )
    })
  })

  describe('contactNotificationEmail', () => {
    it('puts the sender and service in the subject and a short preview', () => {
      // Arrange
      const input = contact

      // Act
      const template = contactNotificationEmail(input, { inboxUrl: LINK })

      // Assert
      expect(template.subject).toBe(
        'Nuevo mensaje de María Pérez · Web y e-commerce',
      )
      expect(template.preview.length).toBeLessThanOrEqual(90)
      expect(template.preview.endsWith('…')).toBe(true)
      expect(detailsOf(template).map((row) => row.label)).toEqual([
        'Nombre',
        'Correo',
        'WhatsApp',
        'Servicio',
        'Recibido',
      ])
    })

    it('leaves out the phone and service when the form had none', () => {
      // Arrange
      const input: ContactMessage = {
        name: 'Luis',
        email: 'luis@correo.com',
        message: 'Hola',
        receivedAt: AT,
      }

      // Act
      const template = contactNotificationEmail(input, { inboxUrl: LINK })

      // Assert
      expect(template.subject).toBe('Nuevo mensaje de Luis')
      expect(template.preview).toBe('Hola')
      expect(detailsOf(template).map((row) => row.label)).toEqual([
        'Nombre',
        'Correo',
        'Recibido',
      ])
    })
  })

  it('points to the admin when the person left only a WhatsApp number', () => {
    // Arrange
    const input: ContactMessage = {
      name: 'Rosa Díaz',
      phone: '+51987654321',
      message: 'Hola',
      receivedAt: AT,
    }

    // Act
    const template = contactNotificationEmail(input, { inboxUrl: LINK })

    // Assert
    expect(detailsOf(template).map((row) => row.label)).toEqual([
      'Nombre',
      'WhatsApp',
      'Recibido',
    ])
    expect(template.blocks).toContainEqual(
      expect.objectContaining({
        kind: 'note',
        text: 'Rosa dejó solo su WhatsApp. Respóndele desde el gestor.',
      }),
    )
  })

  describe('contactAutoReplyEmail', () => {
    it('leaves out the office hours until they are set', () => {
      // Arrange
      const links = { whatsappUrl: LINK, projectsUrl: LINK }

      // Act
      const template = contactAutoReplyEmail(contact, links)

      // Assert
      expect(detailsOf(template).map((row) => row.label)).not.toContain(
        'Horario',
      )
    })

    it('thanks the person by first name and shows the office hours', () => {
      // Arrange
      const links = {
        schedule: 'Lunes a viernes, 9:00 a. m. a 6:00 p. m.',
        whatsappUrl: new URL('https://wa.me/51999999999'),
        projectsUrl: new URL('https://navike21.com/proyectos'),
      }

      // Act
      const template = contactAutoReplyEmail(contact, links)

      // Assert
      expect(template.subject).toBe('Recibimos tu mensaje, María')
      expect(detailsOf(template)).toContainEqual({
        label: 'Horario',
        value: links.schedule,
      })
      expect(template.blocks).toContainEqual({
        kind: 'buttons',
        primary: { label: 'Escríbenos por WhatsApp', url: links.whatsappUrl },
        secondary: {
          label: 'Ver proyectos',
          url: new URL(
            'https://navike21.com/proyectos?utm_source=navike21&utm_medium=email&utm_campaign=respuesta-conversemos',
          ),
        },
      })
      expect(template.campaign).toBe('respuesta-conversemos')
    })

    it('skips the service row when there is none', () => {
      // Arrange
      const input: ContactMessage = {
        name: contact.name,
        email: 'maria@correo.com',
        message: contact.message,
        receivedAt: contact.receivedAt,
      }

      // Act
      const template = contactAutoReplyEmail(input, {
        schedule: 'Lunes',
        whatsappUrl: LINK,
        projectsUrl: LINK,
      })

      // Assert
      expect(detailsOf(template).map((row) => row.label)).toEqual([
        'Enviado',
        'Horario',
      ])
    })
  })

  describe('subscription emails', () => {
    it('tells the waitlist that the site is open', () => {
      // Arrange
      const siteUrl = new URL('https://navike21.com/')

      // Act
      const template = launchNoticeEmail({ name: 'Ana María', siteUrl })

      // Assert
      expect(template.subject).toBe('navike21.com ya está abierta')
      expect(template.blocks[0]).toEqual({
        kind: 'paragraphs',
        items: [
          'Hola, Ana.',
          'Te apuntaste para que te avisáramos cuando abriera navike21.com. Abrimos hoy, viernes 1 de enero.',
          'Ya puedes ver nuestros servicios y los proyectos que hemos hecho, y escribirnos si tienes una idea en mente.',
        ],
      })
      expect(template.blocks).toContainEqual({
        kind: 'button',
        action: {
          label: 'Visitar navike21.com',
          url: new URL(
            'https://navike21.com/?utm_source=navike21&utm_medium=email&utm_campaign=aviso-apertura',
          ),
        },
      })
      expect(template.campaign).toBe('aviso-apertura')
      expect(template.footer.unsubscribeUrl).toBeUndefined()
    })

    it('asks to confirm the address before subscribing', () => {
      // Arrange
      const input = { email: 'maria@correo.com', confirmUrl: LINK }

      // Act
      const template = subscriptionConfirmEmail(input)

      // Assert
      expect(template.blocks[0]).toEqual({
        kind: 'paragraphs',
        items: [
          'Hola.',
          'Pediste recibir novedades de navike21 en maria@correo.com. Confírmalo para empezar.',
        ],
      })
      expect(template.footer.unsubscribeUrl).toBeUndefined()
    })

    it('welcomes the subscriber with the unsubscribe link', () => {
      // Arrange
      const unsubscribeUrl = new URL('https://navike21.com/baja/abc')

      // Act
      const template = subscriptionWelcomeEmail({
        name: 'María',
        projectsUrl: new URL('/proyectos', LINK),
        unsubscribeUrl,
      })

      // Assert
      expect(template.footer.unsubscribeUrl).toBe(unsubscribeUrl)
      expect(template.blocks).toContainEqual(
        expect.objectContaining({ kind: 'list' }),
      )
      expect(template.blocks).toContainEqual({
        kind: 'button',
        action: {
          label: 'Ver proyectos',
          url: new URL(
            '/proyectos?utm_source=navike21&utm_medium=email&utm_campaign=bienvenida-suscripcion',
            LINK,
          ),
        },
      })
    })
  })

  describe('email change', () => {
    it('asks the new address to confirm with a one-day link', () => {
      // Arrange
      const input = {
        name: 'Ana',
        newEmail: 'ana@nuevo.com',
        link: LINK,
        expiresAt: AT,
      }

      // Act
      const template = emailChangeConfirmEmail(input)

      // Assert
      expect(template.subject).toBe('Confirma tu nuevo correo del gestor')
      expect(detailsOf(template)).toContainEqual({
        label: 'Correo nuevo',
        value: 'ana@nuevo.com',
      })
      expect(template.blocks).toContainEqual(
        expect.objectContaining({
          kind: 'button',
          action: { label: 'Confirmar correo', url: LINK },
        }),
      )
    })

    it('tells the old address which one replaced it', () => {
      // Arrange
      const input = {
        name: 'Ana',
        oldEmail: 'ana@navike21.com',
        newEmail: 'ana@nuevo.com',
        changedAt: AT,
      }

      // Act
      const template = emailChangedNoticeEmail(input)

      // Assert
      expect(template.subject).toBe('Tu correo del gestor cambió')
      expect(detailsOf(template).map((row) => row.label)).toEqual([
        'Antes',
        'Ahora',
        'Fecha',
      ])
    })
  })
})
