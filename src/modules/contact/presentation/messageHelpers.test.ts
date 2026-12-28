import type { ContactMessage } from '../domain/message'
import {
  formatListDate,
  formatReceivedAt,
  formatSourcePage,
} from './messageLabels'
import {
  contactLineOf,
  replyByEmailHref,
  replyByWhatsappHref,
} from './messageLinks'
import { buildInboxHref, parseInboxSearchParams } from './messageSearchParams'

const ID = '2A6F3D2C-1111-4C3D-9A0A-0A1B2C3D4E5F'
const NOW = new Date('2026-12-19T14:24:00Z')

const MESSAGE: ContactMessage = {
  id: 'message-1',
  name: 'María Ríos',
  email: 'maria@gmail.com',
  phone: '987654321',
  services: ['web'],
  body: 'Hola.\nQuiero una tienda.',
  page: '/',
  status: 'read',
  autoReplySent: true,
  privacyAcceptedAt: NOW,
  createdAt: NOW,
  updatedAt: NOW,
}

describe('inbox address', () => {
  it('reads the filter, search and open message from the address', () => {
    // Arrange
    const params = { estado: 'archivados', q: ['  tienda  '], id: ID }

    // Act
    const view = parseInboxSearchParams(params)

    // Assert
    expect(view).toEqual({
      filter: 'archived',
      search: 'tienda',
      selectedId: ID.toLowerCase(),
    })
    expect(buildInboxHref(view)).toBe(
      `/admin/mensajes?estado=archivados&q=tienda&id=${ID.toLowerCase()}`,
    )
  })

  it('falls back to all messages and ignores an id that is not one', () => {
    // Arrange
    const params = { estado: 'otro', id: '../etc' }

    // Act
    const view = parseInboxSearchParams(params)

    // Assert
    expect(view).toEqual({ filter: 'all', search: '', selectedId: null })
    expect(buildInboxHref(view)).toBe('/admin/mensajes')
  })
})

describe('message labels', () => {
  it('shows the time today, then Ayer, the weekday and the date', () => {
    // Arrange
    const dates = [
      '2026-12-19T13:00:00Z',
      '2026-12-18T15:00:00Z',
      '2026-12-16T15:00:00Z',
      '2026-12-01T15:00:00Z',
    ].map((value) => new Date(value))

    // Act
    const labels = dates.map((date) => formatListDate(date, NOW))

    // Assert
    expect(labels[0]).toMatch(/^8:00/)
    expect(labels[1]).toBe('Ayer')
    expect(labels[2]).toMatch(/^Mi/)
    expect(labels[3]).toMatch(/1 dic/)
  })

  it('says when it was received and from which page', () => {
    // Arrange
    const yesterday = new Date('2026-12-18T15:00:00Z')

    // Act
    const received = [
      formatReceivedAt(NOW, NOW),
      formatReceivedAt(yesterday, NOW),
    ]
    const pages = ['/', '/proyectos', '/proyectos/caso', '/nosotros'].map(
      formatSourcePage,
    )

    // Assert
    expect(received[0]).toMatch(/^Hoy, 9:24/)
    expect(received[1]).toMatch(/^Ayer, 10:00/)
    expect(pages).toEqual([
      'Formulario de Inicio',
      'Formulario de Proyectos',
      'Formulario de un caso',
      'Formulario de /nosotros',
    ])
  })
})

describe('reply links', () => {
  it('opens mail with the message quoted and WhatsApp with the Peru code', () => {
    // Arrange
    const message = MESSAGE

    // Act
    const mail = replyByEmailHref(message)
    const whatsapp = replyByWhatsappHref(message)

    // Assert
    const mailUrl = new URL(mail ?? '')
    expect(mailUrl.pathname).toBe('maria@gmail.com')
    expect(mailUrl.searchParams.get('subject')).toBe(
      'Re: tu mensaje a navike21',
    )
    expect(mailUrl.searchParams.get('body')).toBe(
      'Hola, María:\n\n\n\n> Hola.\n> Quiero una tienda.',
    )
    expect(mail).not.toContain('+')
    expect(whatsapp).toMatch(
      /^https:\/\/wa\.me\/51987654321\?text=Hola%2C%20Mar%C3%ADa/,
    )
    expect(contactLineOf(message)).toBe('maria@gmail.com · 987654321')
  })

  it('has no link for a channel the person did not leave', () => {
    // Arrange
    const message = { ...MESSAGE, email: null, phone: null }

    // Act
    const links = [replyByEmailHref(message), replyByWhatsappHref(message)]

    // Assert
    expect(links).toEqual([null, null])
  })
})
