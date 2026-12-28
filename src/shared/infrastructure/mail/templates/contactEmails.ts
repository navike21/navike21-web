import type { EmailTemplate } from '../emailLayout'
import { withEmailUtm } from '../utm'
import { firstName, greeting, limaDateTime } from './greeting'

export type ContactMessage = {
  readonly name: string
  /** At least one of email or phone; the form asks for "Correo o WhatsApp". */
  readonly email?: string
  readonly phone?: string
  readonly service?: string
  readonly message: string
  readonly receivedAt: Date
}

const PREVIEW_LENGTH = 90

const previewOf = (text: string): string => {
  const singleLine = text.replaceAll(/\s+/g, ' ').trim()
  return singleLine.length > PREVIEW_LENGTH
    ? `${singleLine.slice(0, PREVIEW_LENGTH - 1).trimEnd()}…`
    : singleLine
}

type ContactNotificationLinks = {
  /** The message in the admin inbox. */
  readonly inboxUrl: URL
}

/** Internal notice; the sender sets Reply-To to the person who wrote. */
export const contactNotificationEmail = (
  contact: ContactMessage,
  { inboxUrl }: ContactNotificationLinks,
): EmailTemplate => ({
  subject: contact.service
    ? `Nuevo mensaje de ${contact.name} · ${contact.service}`
    : `Nuevo mensaje de ${contact.name}`,
  preview: previewOf(contact.message),
  eyebrow: 'Mensaje nuevo',
  title: `${contact.name} te escribió`,
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        'Llegó un mensaje desde el formulario de navike21.com y ya está guardado en la bandeja del gestor.',
      ],
    },
    {
      kind: 'details',
      rows: [
        { label: 'Nombre', value: contact.name },
        ...(contact.email ? [{ label: 'Correo', value: contact.email }] : []),
        ...(contact.phone ? [{ label: 'WhatsApp', value: contact.phone }] : []),
        ...(contact.service
          ? [{ label: 'Servicio', value: contact.service }]
          : []),
        { label: 'Recibido', value: limaDateTime(contact.receivedAt) },
      ],
    },
    { kind: 'quote', label: 'Mensaje', text: contact.message },
    {
      kind: 'button',
      action: { label: 'Ver en el gestor', url: inboxUrl },
    },
    {
      kind: 'note',
      tone: 'info',
      text: contact.email
        ? `Si respondes este correo, tu respuesta le llega directo a ${firstName(contact.name)}.`
        : `${firstName(contact.name)} dejó solo su WhatsApp. Respóndele desde el gestor.`,
    },
  ],
  footer: {
    reason: 'Aviso automático del formulario de contacto de navike21.com.',
  },
})

type AutoReplyDetails = {
  /** Office hours from the site settings, e.g. "Lunes a viernes, 9:00 a. m. a 6:00 p. m.". Left out until set. */
  readonly schedule?: string
  readonly whatsappUrl: URL
  readonly projectsUrl: URL
}

const AUTO_REPLY_CAMPAIGN = 'respuesta-conversemos'

export const contactAutoReplyEmail = (
  contact: ContactMessage,
  { schedule, whatsappUrl, projectsUrl }: AutoReplyDetails,
): EmailTemplate => ({
  subject: `Recibimos tu mensaje, ${firstName(contact.name)}`,
  preview:
    'Gracias por escribir a navike21. Te responderemos a este mismo correo.',
  eyebrow: 'Mensaje recibido',
  title: 'Gracias por escribirnos',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        greeting(contact.name),
        schedule
          ? 'Recibimos tu mensaje y ya está con nuestro equipo. Te responderemos a este mismo correo en nuestro horario de atención.'
          : 'Recibimos tu mensaje y ya está con nuestro equipo. Te responderemos a este mismo correo.',
      ],
    },
    {
      kind: 'details',
      rows: [
        ...(contact.service
          ? [{ label: 'Servicio', value: contact.service }]
          : []),
        { label: 'Enviado', value: limaDateTime(contact.receivedAt) },
        ...(schedule ? [{ label: 'Horario', value: schedule }] : []),
      ],
    },
    { kind: 'quote', label: 'Tu mensaje', text: contact.message },
    {
      kind: 'paragraphs',
      items: ['Si es urgente, también puedes escribirnos por WhatsApp.'],
    },
    {
      kind: 'buttons',
      primary: { label: 'Escríbenos por WhatsApp', url: whatsappUrl },
      secondary: {
        label: 'Ver proyectos',
        url: withEmailUtm(projectsUrl, AUTO_REPLY_CAMPAIGN),
      },
    },
    { kind: 'signature', closing: 'Un saludo,', name: 'El equipo de navike21' },
  ],
  campaign: AUTO_REPLY_CAMPAIGN,
  footer: {
    reason:
      'Recibes este correo porque escribiste a navike21 desde navike21.com.',
  },
})
