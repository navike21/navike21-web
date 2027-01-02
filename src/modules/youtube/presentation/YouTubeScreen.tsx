import 'server-only'
import { requireUser, type User } from '@modules/auth'
import {
  Alert,
  buttonStyles,
  cardClassName,
  CardHeader,
  EmptyState,
  ExternalLinkIcon,
  StatusChip,
  VideoIcon,
} from '@shared/ui'

import {
  canManageConnection,
  getConnection,
} from '../application/connectionUseCases'
import { listVideos } from '../application/videoUseCases'
import {
  getConnectionDeps,
  getVideoDeps,
  isYouTubeConfigured,
} from '../composition'
import {
  canCancel,
  canRetry,
  type ScheduledVideo,
} from '../domain/scheduledVideo'
import type { YouTubeConnection } from '../domain/youtubeConnection'
import { ConfirmActionButton } from './ConfirmActionButton'
import { ScheduleVideoForm } from './ScheduleVideoForm'
import {
  cancelVideoAction,
  disconnectAction,
  retryVideoAction,
} from './youtubeActions'
import {
  CONNECTION_NOTICES,
  isConnectionNotice,
  limaLabel,
  STATUS_LABELS,
  STATUS_TONES,
  studioUrl,
} from './youtubeLabels'

const CONNECT_PATH = '/admin/youtube/conectar'

type YouTubeScreenProps = {
  readonly searchParams: Record<string, string | string[] | undefined>
}

const Header = () => (
  <header className="flex flex-col gap-2">
    <p className="font-mono text-admin-label text-content-tertiary uppercase">
      Redes
    </p>
    <h1 className="font-display text-admin-title font-light">YouTube</h1>
    <p className="text-admin-body text-content-secondary">
      Cada video se sube apenas lo programas, como privado y con su fecha.
      YouTube lo publica solo a la hora; si la subida falla, el gestor reintenta
      y te avisa por correo.
    </p>
  </header>
)

const ConnectionChip = ({
  connection,
}: {
  readonly connection: YouTubeConnection | null
}) => {
  if (!connection) return null
  return connection.revokedAt ? (
    <StatusChip tone="error" label="Hay que conectarlo otra vez" />
  ) : (
    <StatusChip tone="success" label="Conectado" />
  )
}

const ConnectionActions = ({
  connection,
}: {
  readonly connection: YouTubeConnection | null
}) => {
  const healthy = Boolean(connection && !connection.revokedAt)
  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={CONNECT_PATH}
        className={buttonStyles({
          variant: healthy ? 'secondary' : 'primary',
          size: 'sm',
        })}
      >
        {connection ? 'Conectar otra vez' : 'Conectar YouTube'}
      </a>
      {connection ? (
        <ConfirmActionButton
          action={disconnectAction}
          label="Desconectar"
          title="¿Desconectar el canal?"
          detail="El gestor deja de subir videos hasta que lo conectes otra vez. Lo que ya está programado en YouTube sigue igual."
          confirmLabel="Sí, desconectar"
          pendingLabel="Desconectando…"
          danger
        />
      ) : null}
    </div>
  )
}

const ConnectionCard = ({
  connection,
  user,
}: {
  readonly connection: YouTubeConnection | null
  readonly user: User
}) => {
  const canManage = canManageConnection(user)
  return (
    <section className={cardClassName} aria-labelledby="youtube-channel">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1" id="youtube-channel">
          <CardHeader
            title={connection ? connection.channelTitle : 'Canal sin conectar'}
            description={
              connection
                ? `Conectado el ${limaLabel(connection.connectedAt)}.`
                : 'Conecta el canal de navike21 con tu cuenta de Google.'
            }
          />
        </div>
        <ConnectionChip connection={connection} />
      </div>
      {canManage ? (
        <ConnectionActions connection={connection} />
      ) : (
        <p className="text-admin-small text-content-tertiary">
          Solo una persona administradora conecta o cambia el canal.
        </p>
      )}
    </section>
  )
}

const VideoActions = ({
  video,
  now,
}: {
  readonly video: ScheduledVideo
  readonly now: Date
}) => {
  return (
    <div className="flex flex-wrap justify-end gap-1">
      {video.youtubeVideoId ? (
        <a
          href={studioUrl(video.youtubeVideoId)}
          target="_blank"
          rel="noreferrer"
          className={`${buttonStyles({ variant: 'ghost', size: 'sm' })} gap-1.5`}
        >
          Studio
          <ExternalLinkIcon width={14} height={14} />
        </a>
      ) : null}
      {canRetry(video, now) ? (
        <ConfirmActionButton
          id={video.id}
          action={retryVideoAction}
          label="Reintentar"
          title={`¿Reintentar «${video.title}» ahora?`}
          detail="El gestor intenta subirlo ya, sin esperar el próximo intento."
          confirmLabel="Sí, reintentar"
          pendingLabel="Reintentando…"
        />
      ) : null}
      {canCancel(video.status) ? (
        <ConfirmActionButton
          id={video.id}
          action={cancelVideoAction}
          label="Cancelar"
          title={`¿Cancelar «${video.title}»?`}
          detail="No se sube a YouTube y el archivo se borra del almacenamiento."
          confirmLabel="Sí, cancelar"
          pendingLabel="Cancelando…"
          danger
        />
      ) : null}
    </div>
  )
}

const cellClassName = 'px-5 py-4 text-admin-body align-top'
const headerClassName =
  'px-5 py-3 text-left font-mono text-admin-label font-medium text-content-tertiary uppercase'

const VideoTable = ({
  videos,
  now,
}: {
  readonly videos: readonly ScheduledVideo[]
  readonly now: Date
}) => (
  <div className="overflow-x-auto rounded-card border border-line-subtle bg-surface-panel">
    <table className="w-full min-w-[760px] border-collapse">
      <thead className="bg-surface-field">
        <tr>
          <th scope="col" className={headerClassName}>
            Video
          </th>
          <th scope="col" className={headerClassName}>
            Publicación
          </th>
          <th scope="col" className={headerClassName}>
            Estado
          </th>
          <th scope="col" className={headerClassName}>
            <span className="sr-only">Acciones</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {videos.map((video) => (
          <tr key={video.id} className="border-t border-line-subtle">
            <td className={cellClassName}>
              <p className="font-medium">{video.title}</p>
              {video.lastError && video.status !== 'scheduled' ? (
                <p className="mt-1 text-admin-small text-content-tertiary">
                  {video.lastError}
                </p>
              ) : null}
            </td>
            <td
              className={`${cellClassName} font-mono text-admin-small text-content-secondary`}
            >
              {limaLabel(video.publishAt)}
            </td>
            <td className={cellClassName}>
              <StatusChip
                tone={STATUS_TONES[video.status]}
                label={STATUS_LABELS[video.status]}
              />
              {video.status === 'pending' &&
              video.attempts > 0 &&
              video.nextAttemptAt ? (
                <p className="mt-1 text-admin-small text-content-tertiary">
                  {`Intento ${video.attempts + 1} · ${limaLabel(video.nextAttemptAt)}`}
                </p>
              ) : null}
            </td>
            <td className="px-5 py-3">
              <VideoActions video={video} now={now} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

const NoticeFromGoogle = ({ value }: { readonly value: unknown }) => {
  if (!isConnectionNotice(value)) return null
  const notice = CONNECTION_NOTICES[value]
  return <Alert tone={notice.tone}>{notice.text}</Alert>
}

/** Admin screen at /admin/youtube: the channel, the form and the queue. */
export const YouTubeScreen = async ({ searchParams }: YouTubeScreenProps) => {
  const user = await requireUser()
  if (!isYouTubeConfigured()) {
    return (
      <div className="flex flex-col gap-6">
        <Header />
        <Alert tone="warning">
          Faltan YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET y YOUTUBE_TOKEN_KEY en
          las variables de Vercel de este entorno.
        </Alert>
      </div>
    )
  }
  const [connection, videos] = await Promise.all([
    getConnection(getConnectionDeps()),
    listVideos(getVideoDeps()),
  ])
  const canSchedule = Boolean(connection && !connection.revokedAt)

  return (
    <div className="flex flex-col gap-6">
      <Header />
      <NoticeFromGoogle value={searchParams['youtube']} />
      <ConnectionCard connection={connection} user={user} />
      {canSchedule ? (
        <section className={cardClassName} aria-label="Programar un video">
          <CardHeader
            title="Programar un video"
            description="Se sube a YouTube apenas lo guardas."
          />
          <ScheduleVideoForm disabled={false} />
        </section>
      ) : null}
      {videos.length === 0 ? (
        <EmptyState
          icon={<VideoIcon />}
          title="Todavía no hay videos programados"
          description="Los que programes aparecen aquí con su estado en YouTube."
        />
      ) : (
        <VideoTable videos={videos} now={new Date()} />
      )}
    </div>
  )
}
