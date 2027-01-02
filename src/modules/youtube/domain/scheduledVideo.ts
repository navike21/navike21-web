import { HOUR_MS, MINUTE_MS } from '@shared/domain'

/**
 * A video the gestor sends to YouTube as soon as it is scheduled, as private
 * with a publish date, so YouTube itself makes it public on time.
 */
export const VIDEO_STATUSES = [
  'pending',
  'uploading',
  'scheduled',
  'published',
  'failed',
  'cancelled',
] as const

export type VideoStatus = (typeof VIDEO_STATUSES)[number]

export const ACCEPTED_VIDEO_TYPES = [
  'video/mp4',
  'video/quicktime',
  'video/webm',
] as const

export type VideoContentType = (typeof ACCEPTED_VIDEO_TYPES)[number]

/** YouTube's own categories that fit navike21; 28 is Ciencia y tecnología. */
export const VIDEO_CATEGORIES = ['28', '27', '22'] as const

export type VideoCategory = (typeof VIDEO_CATEGORIES)[number]

export const VIDEO_LIMITS = {
  /** The whole video is read into memory once to send it to YouTube. */
  maxBytes: 256 * 1024 * 1024,
  /** YouTube's limits: 100 characters, 5000 bytes, 500 characters of tags. */
  title: 100,
  descriptionBytes: 5000,
  tagsTotal: 500,
  tag: 100,
  /** YouTube needs publishAt in the future; this leaves room for retries. */
  minLeadMs: 15 * MINUTE_MS,
  /** Far enough for a campaign, near enough to catch a wrong year. */
  maxLeadMs: 180 * 24 * HOUR_MS,
  lastError: 500,
} as const

export type VideoFile = {
  readonly url: string
  readonly pathname: string
  readonly filename: string
  readonly contentType: VideoContentType
  readonly sizeBytes: number
}

export type VideoDetails = {
  readonly title: string
  readonly description: string
  readonly tags: readonly string[]
  readonly categoryId: VideoCategory
  readonly madeForKids: boolean
  /** YouTube's "altered or synthetic content" label. */
  readonly containsSyntheticMedia: boolean
  readonly publishAt: Date
}

export type ScheduledVideo = VideoDetails & {
  readonly id: string
  readonly file: VideoFile
  readonly status: VideoStatus
  readonly youtubeVideoId: string | null
  readonly attempts: number
  readonly lastError: string | null
  readonly nextAttemptAt: Date | null
  readonly createdById: string | null
  /** Email of who scheduled it, for failure notices; null if they left. */
  readonly ownerEmail: string | null
  readonly createdAt: Date
}

export type NewScheduledVideo = VideoDetails & {
  readonly file: VideoFile
  readonly createdById: string
  readonly createdAt: Date
}

export type VideoField = 'title' | 'description' | 'tags' | 'publishAt' | 'file'

export type VideoProblem =
  | 'REQUIRED'
  | 'TOO_LONG'
  | 'ANGLE_BRACKETS'
  | 'TOO_SOON'
  | 'TOO_FAR'
  | 'UNSUPPORTED_TYPE'
  | 'TOO_LARGE'

export type VideoProblems = Partial<Record<VideoField, VideoProblem>>

const utf8Bytes = (value: string): number =>
  new TextEncoder().encode(value).length

const hasAngleBrackets = (value: string): boolean => /[<>]/.test(value)

export const isVideoContentType = (value: string): value is VideoContentType =>
  ACCEPTED_VIDEO_TYPES.some((type) => type === value)

/** "web, Lima, , diseño web" → ["web", "Lima", "diseño web"], without repeats. */
export const parseTags = (raw: string): readonly string[] => {
  const seen = new Set<string>()
  const tags: string[] = []
  for (const part of raw.split(',')) {
    const tag = part.trim().replaceAll(/\s+/g, ' ')
    const key = tag.toLowerCase()
    if (tag === '' || seen.has(key)) continue
    seen.add(key)
    tags.push(tag)
  }
  return tags
}

/** YouTube counts quotes around tags that have spaces, and a comma between tags. */
export const tagsLength = (tags: readonly string[]): number =>
  tags.reduce(
    (total, tag, index) =>
      total + tag.length + (tag.includes(' ') ? 2 : 0) + (index > 0 ? 1 : 0),
    0,
  )

const titleProblem = (title: string): VideoProblem | undefined => {
  if (title.trim() === '') return 'REQUIRED'
  if (title.length > VIDEO_LIMITS.title) return 'TOO_LONG'
  return hasAngleBrackets(title) ? 'ANGLE_BRACKETS' : undefined
}

const descriptionProblem = (description: string): VideoProblem | undefined => {
  if (utf8Bytes(description) > VIDEO_LIMITS.descriptionBytes) return 'TOO_LONG'
  return hasAngleBrackets(description) ? 'ANGLE_BRACKETS' : undefined
}

const tagsProblem = (tags: readonly string[]): VideoProblem | undefined => {
  if (tags.some((tag) => tag.length > VIDEO_LIMITS.tag)) return 'TOO_LONG'
  if (tagsLength(tags) > VIDEO_LIMITS.tagsTotal) return 'TOO_LONG'
  return tags.some(hasAngleBrackets) ? 'ANGLE_BRACKETS' : undefined
}

const publishAtProblem = (
  publishAt: Date,
  now: Date,
): VideoProblem | undefined => {
  const lead = publishAt.getTime() - now.getTime()
  if (Number.isNaN(lead)) return 'REQUIRED'
  if (lead < VIDEO_LIMITS.minLeadMs) return 'TOO_SOON'
  return lead > VIDEO_LIMITS.maxLeadMs ? 'TOO_FAR' : undefined
}

export const fileProblem = (file: {
  readonly contentType: string
  readonly sizeBytes: number
}): VideoProblem | undefined => {
  if (!isVideoContentType(file.contentType)) return 'UNSUPPORTED_TYPE'
  if (file.sizeBytes <= 0) return 'REQUIRED'
  return file.sizeBytes > VIDEO_LIMITS.maxBytes ? 'TOO_LARGE' : undefined
}

/** Every rule YouTube would refuse the upload for, checked before it starts. */
export const checkVideo = (
  details: VideoDetails,
  file: VideoFile,
  now: Date,
): VideoProblems => {
  const entries: [VideoField, VideoProblem | undefined][] = [
    ['title', titleProblem(details.title)],
    ['description', descriptionProblem(details.description)],
    ['tags', tagsProblem(details.tags)],
    ['publishAt', publishAtProblem(details.publishAt, now)],
    ['file', fileProblem(file)],
  ]
  const problems: VideoProblems = {}
  for (const [field, problem] of entries) {
    if (problem) problems[field] = problem
  }
  return problems
}

/** Waits after each failed attempt: 15 min, 30 min, 1 h, 2 h, 4 h, then every 8 h. */
const RETRY_DELAYS_MS = [
  15 * MINUTE_MS,
  30 * MINUTE_MS,
  HOUR_MS,
  2 * HOUR_MS,
  4 * HOUR_MS,
  8 * HOUR_MS,
] as const

/** The last attempt must finish a few minutes before the publish time. */
export const LAST_ATTEMPT_MARGIN_MS = 5 * MINUTE_MS

/** How long an upload may hold its claim before another run may take it. */
export const UPLOAD_LOCK_MS = 10 * MINUTE_MS

/**
 * When to try again after `attempts` failures, or null when the publish time
 * is too close: then the video is given up and the owner is told.
 */
export const nextAttemptAt = (
  attempts: number,
  now: Date,
  publishAt: Date,
): Date | null => {
  const index = Math.min(Math.max(attempts, 1), RETRY_DELAYS_MS.length) - 1
  const next = new Date(now.getTime() + (RETRY_DELAYS_MS[index] ?? HOUR_MS))
  const deadline = publishAt.getTime() - LAST_ATTEMPT_MARGIN_MS
  if (now.getTime() >= deadline) return null
  return next.getTime() > deadline ? new Date(deadline) : next
}

/** A video can be cancelled until YouTube has it. */
export const canCancel = (status: VideoStatus): boolean => status === 'pending'

/**
 * A video waiting between attempts can be tried right away. A failed one
 * cannot: its file is gone, so it is scheduled again with a new upload.
 */
export const canRetry = (video: ScheduledVideo, now: Date): boolean =>
  video.status === 'pending' &&
  video.publishAt.getTime() - LAST_ATTEMPT_MARGIN_MS > now.getTime()

/** After this, a video YouTube still shows as private counts as failed. */
export const PUBLISH_GRACE_MS = HOUR_MS

export const shortError = (message: string): string =>
  message.length > VIDEO_LIMITS.lastError
    ? `${message.slice(0, VIDEO_LIMITS.lastError - 1)}…`
    : message
