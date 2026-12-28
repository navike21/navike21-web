import type { EmailTemplate } from '../emailLayout'
import { withEmailUtm } from '../utm'
import { greeting } from './greeting'

const CAMPAIGNS = {
  confirm: 'confirmar-suscripcion',
  welcome: 'bienvenida-suscripcion',
  launch: 'aviso-apertura',
} as const

type ConfirmInput = {
  readonly name?: string
  readonly email: string
  readonly confirmUrl: URL
}

/** Double opt-in: the address joins the list only after this link. */
export const subscriptionConfirmEmail = ({
  name,
  email,
  confirmUrl,
}: ConfirmInput): EmailTemplate => ({
  subject: 'Confirma tu suscripción a navike21',
  preview: 'Un clic y listo. Si no fuiste tú, ignora este correo.',
  eyebrow: 'Suscripción',
  title: 'Confirma tu correo',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        greeting(name),
        `Pediste recibir novedades de navike21 en ${email}. Confírmalo para empezar.`,
      ],
    },
    {
      kind: 'button',
      action: { label: 'Confirmar suscripción', url: confirmUrl },
      fallback: true,
    },
    {
      kind: 'note',
      tone: 'info',
      text: 'Si no te suscribiste, ignora este correo y no te enviaremos nada más.',
    },
  ],
  campaign: CAMPAIGNS.confirm,
  footer: {
    reason:
      'Recibes este correo porque alguien se suscribió con esta dirección en navike21.com.',
  },
})

type WelcomeInput = {
  readonly name?: string
  readonly projectsUrl: URL
  readonly unsubscribeUrl: URL
}

export const subscriptionWelcomeEmail = ({
  name,
  projectsUrl,
  unsubscribeUrl,
}: WelcomeInput): EmailTemplate => ({
  subject: 'Te damos la bienvenida a navike21',
  preview: 'Esto es lo que vas a recibir de nosotros.',
  eyebrow: 'Bienvenida',
  title: 'Ya eres parte de navike21',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        greeting(name),
        'Gracias por confirmar tu suscripción. Te escribiremos solo cuando tengamos algo útil que contarte:',
      ],
    },
    {
      kind: 'list',
      items: [
        'Proyectos nuevos y casos de estudio',
        'Ideas para tu web, tu marca y tu tienda en línea',
        'Novedades de nuestros servicios',
      ],
    },
    {
      kind: 'button',
      action: {
        label: 'Ver proyectos',
        url: withEmailUtm(projectsUrl, CAMPAIGNS.welcome),
      },
    },
  ],
  campaign: CAMPAIGNS.welcome,
  footer: {
    reason:
      'Recibes este correo porque te suscribiste a las novedades de navike21.',
    unsubscribeUrl,
  },
})

type LaunchNoticeInput = {
  readonly name?: string
  readonly siteUrl: URL
}

/** The one email the waitlist promised, sent on launch day. */
export const launchNoticeEmail = ({
  name,
  siteUrl,
}: LaunchNoticeInput): EmailTemplate => ({
  subject: 'navike21.com ya está abierta',
  preview: 'Abrimos hoy, viernes 1 de enero. Ya puedes visitarnos.',
  eyebrow: 'Lista de espera',
  title: 'Ya abrimos',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        greeting(name),
        'Te apuntaste para que te avisáramos cuando abriera navike21.com. Abrimos hoy, viernes 1 de enero.',
        'Ya puedes ver nuestros servicios y los proyectos que hemos hecho, y escribirnos si tienes una idea en mente.',
      ],
    },
    {
      kind: 'button',
      action: {
        label: 'Visitar navike21.com',
        url: withEmailUtm(siteUrl, CAMPAIGNS.launch),
      },
    },
    {
      kind: 'note',
      tone: 'info',
      text: 'Este es el único correo que te enviamos por la lista de espera, como te prometimos.',
    },
    { kind: 'signature', closing: 'Un saludo,', name: 'El equipo de navike21' },
  ],
  campaign: CAMPAIGNS.launch,
  footer: {
    reason:
      'Recibes este correo porque dejaste tu dirección en la lista de espera de navike21.com.',
  },
})
