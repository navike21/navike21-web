import type { EmailTemplate } from '../emailLayout'
import { limaDateTime } from './greeting'

const YOUTUBE_REASON =
  'Aviso automático del gestor de navike21: programaste este video para YouTube.'

type VideoSummary = {
  readonly title: string
  readonly publishAt: Date
}

type Links = {
  /** The YouTube screen of the gestor. */
  readonly screenUrl: URL
}

const videoRows = (video: VideoSummary) => [
  { label: 'Video', value: video.title },
  { label: 'Publicación', value: limaDateTime(video.publishAt) },
]

export const youtubeRetryingEmail = (
  video: VideoSummary & {
    readonly detail: string
    readonly nextAttemptAt: Date
  },
  { screenUrl }: Links,
): EmailTemplate => ({
  subject: `No se pudo subir «${video.title}» a YouTube; lo reintento`,
  preview:
    'El gestor lo vuelve a intentar solo hasta antes de la hora de publicación.',
  eyebrow: 'YouTube',
  title: 'La subida falló, va un reintento',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        'El primer intento de subir el video a YouTube falló. El gestor lo vuelve a intentar solo, cada vez con más espacio, hasta 5 minutos antes de la publicación.',
      ],
    },
    {
      kind: 'details',
      rows: [
        ...videoRows(video),
        { label: 'Próximo intento', value: limaDateTime(video.nextAttemptAt) },
      ],
    },
    { kind: 'quote', label: 'Lo que respondió YouTube', text: video.detail },
    { kind: 'button', action: { label: 'Ver en el gestor', url: screenUrl } },
  ],
  footer: { reason: YOUTUBE_REASON },
})

export const youtubeFailedEmail = (
  video: VideoSummary & { readonly detail: string },
  { screenUrl }: Links,
): EmailTemplate => ({
  subject: `«${video.title}» no quedó programado en YouTube`,
  preview: 'Súbelo o prográmalo a mano en YouTube Studio.',
  eyebrow: 'YouTube',
  title: 'El video no quedó programado',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        'El gestor dejó de intentarlo. Para que salga a tiempo, súbelo o prográmalo a mano en YouTube Studio.',
      ],
    },
    { kind: 'details', rows: videoRows(video) },
    { kind: 'quote', label: 'Motivo', text: video.detail },
    {
      kind: 'buttons',
      primary: {
        label: 'Abrir YouTube Studio',
        url: new URL('https://studio.youtube.com/'),
      },
      secondary: { label: 'Ver en el gestor', url: screenUrl },
    },
  ],
  footer: { reason: YOUTUBE_REASON },
})

export const youtubeReconnectEmail = (
  video: VideoSummary,
  { screenUrl }: Links,
): EmailTemplate => ({
  subject: 'Conecta otra vez el canal de YouTube en el gestor',
  preview: 'Las subidas esperan a que vuelvas a conectar el canal.',
  eyebrow: 'YouTube',
  title: 'Google pidió conectar el canal otra vez',
  blocks: [
    {
      kind: 'paragraphs',
      items: [
        'Google ya no acepta el permiso guardado, por ejemplo después de cambiar la contraseña o de quitar el acceso. Las subidas quedan en espera hasta que conectes el canal otra vez.',
      ],
    },
    { kind: 'details', rows: videoRows(video) },
    {
      kind: 'button',
      action: { label: 'Conectar YouTube', url: screenUrl },
    },
  ],
  footer: { reason: YOUTUBE_REASON },
})
