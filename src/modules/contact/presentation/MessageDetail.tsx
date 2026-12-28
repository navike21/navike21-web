import {
  ArchiveIcon,
  buttonStyles,
  CheckIcon,
  DeleteButton,
  LockIcon,
  MailIcon,
  MessageIcon,
  SubmitButton,
} from '@shared/ui'

import {
  initialsOf,
  servicesLabel,
  type ContactMessage,
} from '../domain/message'
import { deleteMessageAction, setMessageStatusAction } from './contactActions'
import { formatReceivedAt, formatSourcePage } from './messageLabels'
import {
  contactLineOf,
  replyByEmailHref,
  replyByWhatsappHref,
} from './messageLinks'
import { MessageStatusSelect } from './MessageStatusSelect'

const formatDay = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Lima',
})

const autoReplyNote = (message: ContactMessage): string => {
  if (message.autoReplySent) return 'Respuesta automática enviada.'
  if (message.email) return 'La respuesta automática no se pudo enviar.'
  return 'Dejó solo WhatsApp, así que no recibió respuesta automática.'
}

const StatusButton = ({
  id,
  status,
  label,
  icon,
  variant,
}: {
  readonly id: string
  readonly status: ContactMessage['status']
  readonly label: string
  readonly icon: React.ReactNode
  readonly variant: 'ghost' | 'secondary'
}) => (
  <form action={setMessageStatusAction}>
    <input type="hidden" name="id" value={id} />
    <input type="hidden" name="status" value={status} />
    <SubmitButton
      variant={variant}
      size="md"
      icon={icon}
      pendingLabel="Guardando…"
    >
      {label}
    </SubmitButton>
  </form>
)

const Fact = ({
  label,
  value,
}: {
  readonly label: string
  readonly value: string
}) => (
  <div className="flex flex-1 flex-col gap-1 rounded-field border border-line-subtle bg-surface-panel px-4 py-3">
    <dt className="font-mono text-admin-label text-content-tertiary uppercase">
      {label}
    </dt>
    <dd className="text-admin-body font-medium">{value}</dd>
  </div>
)

type MessageDetailProps = {
  readonly message: ContactMessage
  readonly now: Date
  /** Only an admin sees the delete button. */
  readonly canDelete?: boolean
}

export const MessageDetail = ({
  message,
  now,
  canDelete = false,
}: MessageDetailProps) => {
  const emailHref = replyByEmailHref(message)
  const whatsappHref = replyByWhatsappHref(message)
  const archived = message.status === 'archived'

  return (
    <article aria-labelledby="message-title" className="flex flex-col gap-7">
      <header className="flex flex-wrap items-center gap-4">
        <span
          aria-hidden="true"
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-button text-admin-body font-semibold"
        >
          {initialsOf(message.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id="message-title"
            className="font-display text-admin-section font-semibold"
          >
            {message.name}
          </h2>
          <p className="text-admin-small text-content-secondary">
            {contactLineOf(message)}
          </p>
        </div>
        <MessageStatusSelect
          key={message.status}
          id={message.id}
          status={message.status}
        />
        <StatusButton
          id={message.id}
          status={archived ? 'read' : 'archived'}
          label={archived ? 'Sacar del archivo' : 'Archivar'}
          icon={<ArchiveIcon width={16} height={16} />}
          variant="ghost"
        />
      </header>
      <dl className="flex flex-wrap gap-3">
        <Fact
          label={message.services.length > 1 ? 'Servicios' : 'Servicio'}
          value={servicesLabel(message.services)}
        />
        <Fact
          label="Recibido"
          value={formatReceivedAt(message.createdAt, now)}
        />
        <Fact label="Desde" value={formatSourcePage(message.page)} />
      </dl>
      <section
        aria-label="Mensaje"
        className="flex flex-col gap-3.5 rounded-image border border-line-subtle bg-surface-panel px-7 pt-6 pb-7"
      >
        <h3 className="font-mono text-admin-label text-content-tertiary uppercase">
          Mensaje
        </h3>
        <p className="text-admin-body leading-[1.65] whitespace-pre-line">
          {message.body}
        </p>
      </section>
      <p className="flex items-center gap-2 text-admin-small text-content-secondary">
        <LockIcon
          width={16}
          height={16}
          className="shrink-0 text-status-success"
        />
        Aceptó la política de privacidad el{' '}
        {formatDay.format(message.privacyAcceptedAt)}. {autoReplyNote(message)}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {emailHref ? (
          <a href={emailHref} className={buttonStyles({ size: 'md' })}>
            <MailIcon width={18} height={18} />
            Responder por correo
          </a>
        ) : null}
        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({
              variant: emailHref ? 'secondary' : 'primary',
              size: 'md',
            })}
          >
            <MessageIcon width={18} height={18} />
            Escribir por WhatsApp
          </a>
        ) : null}
        {message.status === 'replied' ? null : (
          <StatusButton
            id={message.id}
            status="replied"
            label="Marcar respondido"
            icon={<CheckIcon width={18} height={18} />}
            variant="ghost"
          />
        )}
        {canDelete ? (
          <DeleteButton
            id={message.id}
            action={deleteMessageAction}
            title={`¿Borrar el mensaje de ${message.name}?`}
            detail="Se borra para siempre de la base de datos. Hazlo cuando pasen los plazos de la política de privacidad o si la persona lo pide."
          />
        ) : null}
      </div>
      <p className="max-w-150 text-admin-small text-content-tertiary">
        Responder abre tu correo o WhatsApp con el mensaje citado. El gestor no
        envía respuestas por sí mismo.
      </p>
    </article>
  )
}
