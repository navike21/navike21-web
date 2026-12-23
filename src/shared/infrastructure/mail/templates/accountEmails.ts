import type { EmailTemplate } from '../emailLayout'
import { greeting, limaDateTime } from './greeting'

const ACCOUNT_REASON =
  'Recibes este correo porque tienes una cuenta en el gestor de navike21.'

type PasswordResetInput = {
  readonly name: string
  readonly email: string
  readonly link: URL
  readonly expiresAt: Date
}

export const passwordResetEmail = ({
  name,
  email,
  link,
  expiresAt,
}: PasswordResetInput): EmailTemplate => ({
  subject: 'Tu enlace para crear una nueva contraseña',
  preview: 'Vence en 1 hora y funciona una sola vez.',
  eyebrow: 'Recuperar acceso',
  title: 'Crea una nueva contraseña',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        greeting(name),
        'Recibimos un pedido para cambiar la contraseña de tu cuenta en el gestor de navike21.',
      ],
    },
    {
      kind: 'details',
      rows: [
        { label: 'Cuenta', value: email },
        { label: 'Vence', value: limaDateTime(expiresAt) },
      ],
    },
    {
      kind: 'button',
      action: { label: 'Crear contraseña', url: link },
      fallback: true,
    },
    {
      kind: 'note',
      tone: 'info',
      text: 'Si no lo pediste tú, ignora este correo: tu contraseña no cambia.',
    },
  ],
  footer: { reason: ACCOUNT_REASON },
})

type InvitationInput = {
  readonly name: string
  readonly email: string
  readonly invitedBy: string
  readonly roleLabel: string
  readonly link: URL
  readonly expiresAt: Date
}

export const invitationEmail = ({
  name,
  email,
  invitedBy,
  roleLabel,
  link,
  expiresAt,
}: InvitationInput): EmailTemplate => ({
  subject: `${invitedBy} te invitó al gestor de navike21`,
  preview: 'Crea tu contraseña para entrar. La invitación vence en 48 horas.',
  eyebrow: 'Invitación',
  title: 'Te invitaron al gestor de navike21',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        greeting(name),
        `${invitedBy} te invitó a editar la web de navike21. Crea tu contraseña para entrar.`,
      ],
    },
    {
      kind: 'details',
      rows: [
        { label: 'Tu usuario', value: email },
        { label: 'Rol', value: roleLabel },
        { label: 'Vence', value: limaDateTime(expiresAt) },
      ],
    },
    {
      kind: 'button',
      action: { label: 'Crear mi contraseña', url: link },
      fallback: true,
    },
    {
      kind: 'note',
      tone: 'security',
      text: 'Si no esperabas esta invitación, puedes ignorar este correo.',
    },
  ],
  footer: {
    reason: `Recibes este correo porque ${invitedBy} te invitó al gestor de navike21.`,
  },
})

type PasswordChangedInput = {
  readonly name: string
  readonly email: string
  readonly changedAt: Date
  readonly recoverUrl: URL
}

export const passwordChangedEmail = ({
  name,
  email,
  changedAt,
  recoverUrl,
}: PasswordChangedInput): EmailTemplate => ({
  subject: 'Tu contraseña del gestor cambió',
  preview: 'Si no fuiste tú, recupera tu cuenta ahora.',
  eyebrow: 'Seguridad',
  title: 'Tu contraseña cambió',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        greeting(name),
        'La contraseña de tu cuenta en el gestor de navike21 se cambió y cerramos tus sesiones abiertas en otros equipos.',
      ],
    },
    {
      kind: 'details',
      rows: [
        { label: 'Cuenta', value: email },
        { label: 'Fecha', value: limaDateTime(changedAt) },
      ],
    },
    {
      kind: 'note',
      tone: 'alert',
      text: '¿No fuiste tú? Crea una nueva contraseña ahora y avisa al administrador del gestor.',
    },
    {
      kind: 'button',
      action: { label: 'Recuperar mi cuenta', url: recoverUrl },
      variant: 'secondary',
    },
  ],
  footer: { reason: ACCOUNT_REASON },
})

type EmailChangeConfirmInput = {
  readonly name: string
  readonly newEmail: string
  readonly link: URL
  readonly expiresAt: Date
}

export const emailChangeConfirmEmail = ({
  name,
  newEmail,
  link,
  expiresAt,
}: EmailChangeConfirmInput): EmailTemplate => ({
  subject: 'Confirma tu nuevo correo del gestor',
  preview: 'Vence en 24 horas y funciona una sola vez.',
  eyebrow: 'Mi cuenta',
  title: 'Confirma tu nuevo correo',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        greeting(name),
        'Pediste usar este correo para entrar al gestor de navike21. Confírmalo para que el cambio se haga.',
      ],
    },
    {
      kind: 'details',
      rows: [
        { label: 'Correo nuevo', value: newEmail },
        { label: 'Vence', value: limaDateTime(expiresAt) },
      ],
    },
    {
      kind: 'button',
      action: { label: 'Confirmar correo', url: link },
      fallback: true,
    },
    {
      kind: 'note',
      tone: 'info',
      text: 'Si no lo pediste tú, ignora este correo: tu cuenta sigue con el correo de antes.',
    },
  ],
  footer: { reason: ACCOUNT_REASON },
})

type EmailChangedNoticeInput = {
  readonly name: string
  readonly oldEmail: string
  readonly newEmail: string
  readonly changedAt: Date
}

export const emailChangedNoticeEmail = ({
  name,
  oldEmail,
  newEmail,
  changedAt,
}: EmailChangedNoticeInput): EmailTemplate => ({
  subject: 'Tu correo del gestor cambió',
  preview: 'Si no fuiste tú, avisa al administrador del gestor.',
  eyebrow: 'Seguridad',
  title: 'Tu correo de acceso cambió',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        greeting(name),
        'Desde ahora entras al gestor de navike21 con tu correo nuevo. Este correo ya no sirve para entrar.',
      ],
    },
    {
      kind: 'details',
      rows: [
        { label: 'Antes', value: oldEmail },
        { label: 'Ahora', value: newEmail },
        { label: 'Fecha', value: limaDateTime(changedAt) },
      ],
    },
    {
      kind: 'note',
      tone: 'alert',
      text: '¿No fuiste tú? Avisa al administrador del gestor para que recupere tu cuenta.',
    },
  ],
  footer: { reason: ACCOUNT_REASON },
})
