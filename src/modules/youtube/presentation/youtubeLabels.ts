import type { StatusTone } from '@shared/ui'

import type {
  VideoCategory,
  VideoField,
  VideoProblem,
  VideoStatus,
} from '../domain/scheduledVideo'

export const STATUS_LABELS: Readonly<Record<VideoStatus, string>> = {
  pending: 'Por subir',
  uploading: 'Subiendo',
  scheduled: 'Programado',
  published: 'Publicado',
  failed: 'Falló',
  cancelled: 'Cancelado',
}

export const STATUS_TONES: Readonly<Record<VideoStatus, StatusTone>> = {
  pending: 'warning',
  uploading: 'warning',
  scheduled: 'success',
  published: 'success',
  failed: 'error',
  cancelled: 'neutral',
}

export const CATEGORY_LABELS: Readonly<Record<VideoCategory, string>> = {
  '28': 'Ciencia y tecnología',
  '27': 'Educación',
  '22': 'Personas y blogs',
}

const VIDEO_FIELDS: readonly VideoField[] = [
  'title',
  'description',
  'tags',
  'publishAt',
  'file',
]

const PROBLEM_MESSAGES: Readonly<
  Record<VideoField, Partial<Record<VideoProblem, string>>>
> = {
  title: {
    REQUIRED: 'Escribe un título.',
    TOO_LONG: 'El título tiene más de 100 caracteres.',
    ANGLE_BRACKETS: 'YouTube no acepta < ni > en el título.',
  },
  description: {
    TOO_LONG: 'La descripción pasa el límite de YouTube (5000 bytes).',
    ANGLE_BRACKETS: 'YouTube no acepta < ni > en la descripción.',
  },
  tags: {
    TOO_LONG: 'Las etiquetas suman más de 500 caracteres.',
    ANGLE_BRACKETS: 'YouTube no acepta < ni > en las etiquetas.',
  },
  publishAt: {
    REQUIRED: 'Elige la fecha y hora de publicación.',
    TOO_SOON: 'Elige una hora con al menos 15 minutos de margen.',
    TOO_FAR: 'Elige una fecha dentro de los próximos 6 meses.',
  },
  file: {
    REQUIRED: 'Sube el video primero.',
    UNSUPPORTED_TYPE: 'El video tiene que ser MP4, MOV o WebM.',
    TOO_LARGE: 'El video pesa más de 256 MB.',
  },
}

export const problemMessages = (
  problems: Partial<Record<VideoField, VideoProblem>>,
): Record<string, string> => {
  const messages: Record<string, string> = {}
  for (const field of VIDEO_FIELDS) {
    const problem = problems[field]
    const text = problem ? PROBLEM_MESSAGES[field][problem] : undefined
    if (text) messages[field] = text
  }
  return messages
}

/** Lima has no daylight saving time: always UTC-5. */
const LIMA_OFFSET = '-05:00'
const LIMA_OFFSET_MS = 5 * 60 * 60 * 1000

/** "2027-01-09T19:00", typed in Lima time, as a Date. */
export const fromLimaInput = (value: string): Date =>
  new Date(`${value}:00${LIMA_OFFSET}`)

/** A Date as the value of a datetime-local input, in Lima time. */
export const toLimaInput = (date: Date): string =>
  new Date(date.getTime() - LIMA_OFFSET_MS).toISOString().slice(0, 16)

const lima = new Intl.DateTimeFormat('es-PE', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'America/Lima',
})

/** "sáb, 9 ene, 7:00 p. m.", in Lima time. */
export const limaLabel = (date: Date): string => lima.format(date)

export const formatSize = (bytes: number): string =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`

export const studioUrl = (youtubeVideoId: string): string =>
  `https://studio.youtube.com/video/${encodeURIComponent(youtubeVideoId)}/edit`

export const CONNECTION_NOTICES = {
  conectado: {
    tone: 'success',
    text: 'Canal conectado. Ya puedes programar videos.',
  },
  cancelado: {
    tone: 'info',
    text: 'No se conectó el canal: se canceló en Google.',
  },
  'sin-permiso': {
    tone: 'error',
    text: 'Solo una persona administradora conecta el canal.',
  },
  'sin-configurar': {
    tone: 'warning',
    text: 'Faltan las variables de YouTube en Vercel para este entorno.',
  },
  'sin-canal': {
    tone: 'error',
    text: 'Esa cuenta de Google no tiene un canal de YouTube.',
  },
  'sin-token': {
    tone: 'error',
    text: 'Google no entregó el permiso permanente. Quita el acceso de «navike21» en myaccount.google.com/permissions y conecta otra vez.',
  },
  vencido: {
    tone: 'error',
    text: 'La conexión tardó demasiado o se abrió en otra pestaña. Inténtalo otra vez.',
  },
  error: {
    tone: 'error',
    text: 'Google rechazó la conexión. Inténtalo otra vez.',
  },
} as const

export type ConnectionNotice = keyof typeof CONNECTION_NOTICES

export const isConnectionNotice = (value: unknown): value is ConnectionNotice =>
  typeof value === 'string' && Object.hasOwn(CONNECTION_NOTICES, value)
