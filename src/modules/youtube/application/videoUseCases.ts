import { err, ok, MINUTE_MS, type Clock, type Result } from '@shared/domain'

import {
  canCancel,
  canRetry,
  checkVideo,
  LAST_ATTEMPT_MARGIN_MS,
  nextAttemptAt,
  PUBLISH_GRACE_MS,
  shortError,
  UPLOAD_LOCK_MS,
  type ScheduledVideo,
  type VideoDetails,
  type VideoFile,
  type VideoProblems,
} from '../domain/scheduledVideo'
import type {
  RemoteVideoStatus,
  ScheduledVideoRepository,
  VideoNotifier,
  VideoStorage,
  YouTubeApi,
  YouTubeConnectionRepository,
  YouTubeError,
} from '../domain/youtubePorts'
import type { Actor } from './connectionUseCases'

export type VideoDeps = {
  readonly videos: ScheduledVideoRepository
  readonly connections: YouTubeConnectionRepository
  readonly api: YouTubeApi
  readonly storage: VideoStorage
  readonly notifier: VideoNotifier
  readonly clock: Clock
}

export type ScheduleError =
  | { readonly code: 'INVALID'; readonly problems: VideoProblems }
  | { readonly code: 'NOT_CONNECTED' }
  | { readonly code: 'FILE_NOT_FOUND' }

export type VideoActionError =
  | { readonly code: 'NOT_FOUND' }
  | { readonly code: 'NOT_ALLOWED' }

export type UploadOutcome =
  | 'scheduled'
  | 'retrying'
  | 'waiting'
  | 'failed'
  | 'skipped'

export const VIDEO_LIST_LIMIT = 50
/** Uploads per scheduled run; each can take a minute or two. */
const DUE_BATCH = 3
/** While the channel is disconnected, look again this often. */
const RECONNECT_WAIT_MS = 30 * MINUTE_MS

const MESSAGES = {
  missingFile:
    'El archivo del video ya no está en el almacenamiento. Vuelve a programarlo.',
  reconnect:
    'YouTube pidió conectar el canal otra vez. La subida espera a que lo hagas.',
  notConnected: 'El canal de YouTube no está conectado.',
  gone: 'El video ya no está en YouTube.',
  stillPrivate:
    'Pasó la hora de publicación y YouTube sigue mostrando el video como privado.',
} as const

export const listVideos = (
  deps: Pick<VideoDeps, 'videos'>,
): Promise<readonly ScheduledVideo[]> => deps.videos.list(VIDEO_LIST_LIMIT)

/** Saves the video; the caller starts the upload right after answering. */
export const scheduleVideo = async (
  deps: VideoDeps,
  actor: Actor,
  input: { readonly details: VideoDetails; readonly file: VideoFile },
): Promise<Result<ScheduledVideo, ScheduleError>> => {
  const now = deps.clock()
  const problems = checkVideo(input.details, input.file, now)
  if (Object.keys(problems).length > 0) {
    return err({ code: 'INVALID', problems })
  }
  const connection = await deps.connections.find()
  if (!connection || connection.revokedAt) return err({ code: 'NOT_CONNECTED' })
  if (!deps.storage.isOwnFile(input.file.url)) {
    return err({ code: 'FILE_NOT_FOUND' })
  }
  const video = await deps.videos.add({
    ...input.details,
    file: input.file,
    createdById: actor.id,
    createdAt: now,
  })
  return ok(video)
}

const deadlineOf = (video: ScheduledVideo): number =>
  video.publishAt.getTime() - LAST_ATTEMPT_MARGIN_MS

const giveUp = async (
  deps: VideoDeps,
  video: ScheduledVideo,
  detail: string,
): Promise<UploadOutcome> => {
  await deps.videos.markFailure(video.id, {
    attempts: video.attempts + 1,
    lastError: shortError(detail),
    nextAttemptAt: null,
  })
  await deps.storage.remove(video.file.url).catch(() => undefined)
  await deps.notifier.notify({ kind: 'failed', video, detail })
  return 'failed'
}

const recordFailure = async (
  deps: VideoDeps,
  video: ScheduledVideo,
  detail: string,
): Promise<UploadOutcome> => {
  const attempts = video.attempts + 1
  const next = nextAttemptAt(attempts, deps.clock(), video.publishAt)
  if (!next) return giveUp(deps, video, detail)
  await deps.videos.markFailure(video.id, {
    attempts,
    lastError: shortError(detail),
    nextAttemptAt: next,
  })
  if (attempts === 1) {
    await deps.notifier.notify({
      kind: 'retrying',
      video,
      detail,
      nextAttemptAt: next,
    })
  }
  return 'retrying'
}

/** The channel must be connected again; the video waits without using attempts. */
const waitForReconnect = async (
  deps: VideoDeps,
  video: ScheduledVideo,
  alreadyRevoked: boolean,
): Promise<UploadOutcome> => {
  const now = deps.clock()
  if (now.getTime() >= deadlineOf(video)) {
    return giveUp(deps, video, MESSAGES.reconnect)
  }
  if (!alreadyRevoked) {
    await deps.connections.markRevoked(now)
    await deps.notifier.notify({ kind: 'reconnect', video })
  }
  const next = Math.min(now.getTime() + RECONNECT_WAIT_MS, deadlineOf(video))
  await deps.videos.markWaiting(video.id, MESSAGES.reconnect, new Date(next))
  return 'waiting'
}

const handleApiError = (
  deps: VideoDeps,
  video: ScheduledVideo,
  error: YouTubeError,
): Promise<UploadOutcome> => {
  if (error.code === 'AUTH_REVOKED') return waitForReconnect(deps, video, false)
  if (error.code === 'REJECTED') return giveUp(deps, video, error.detail)
  return recordFailure(deps, video, error.detail)
}

const freshAccessToken = async (
  deps: VideoDeps,
): Promise<Result<string, 'NOT_CONNECTED' | YouTubeError>> => {
  const [connection, refreshToken] = await Promise.all([
    deps.connections.find(),
    deps.connections.refreshToken(),
  ])
  if (!connection || connection.revokedAt || !refreshToken) {
    return err('NOT_CONNECTED')
  }
  return deps.api.accessToken(refreshToken)
}

const sendToYouTube = async (
  deps: VideoDeps,
  video: ScheduledVideo,
): Promise<UploadOutcome> => {
  const token = await freshAccessToken(deps)
  if (!token.ok) {
    return token.error === 'NOT_CONNECTED'
      ? waitForReconnect(deps, video, true)
      : handleApiError(deps, video, token.error)
  }
  const bytes = await deps.storage.read(video.file.url)
  if (!bytes) return giveUp(deps, video, MESSAGES.missingFile)
  const uploaded = await deps.api.upload(token.value, {
    details: video,
    contentType: video.file.contentType,
    bytes,
  })
  if (!uploaded.ok) return handleApiError(deps, video, uploaded.error)
  await deps.videos.markScheduled(video.id, uploaded.value)
  await deps.storage.remove(video.file.url).catch(() => undefined)
  return 'scheduled'
}

const isWaitingForUpload = (video: ScheduledVideo): boolean =>
  video.status === 'pending' || video.status === 'uploading'

/**
 * One upload attempt. The claim keeps two runs (the one right after saving
 * and the scheduled one) from sending the same video twice.
 */
export const uploadVideo = async (
  deps: VideoDeps,
  id: string,
): Promise<UploadOutcome> => {
  const video = await deps.videos.find(id)
  if (!video || !isWaitingForUpload(video)) return 'skipped'
  const now = deps.clock()
  const claimed = await deps.videos.claim(
    id,
    now,
    new Date(now.getTime() + UPLOAD_LOCK_MS),
  )
  if (!claimed) return 'skipped'
  try {
    return await sendToYouTube(deps, video)
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    return recordFailure(deps, video, detail)
  }
}

export type DueReport = Readonly<Record<UploadOutcome, number>>

/** The scheduled run: tries every upload whose time has come, a few at a time. */
export const runDueUploads = async (deps: VideoDeps): Promise<DueReport> => {
  const report: Record<UploadOutcome, number> = {
    scheduled: 0,
    retrying: 0,
    waiting: 0,
    failed: 0,
    skipped: 0,
  }
  const due = await deps.videos.due(deps.clock(), DUE_BATCH)
  for (const video of due) {
    report[await uploadVideo(deps, video.id)] += 1
  }
  return report
}

const reviewOne = async (
  deps: VideoDeps,
  video: ScheduledVideo,
  remote: RemoteVideoStatus | undefined,
): Promise<void> => {
  if (!remote) {
    await deps.videos.setStatus(video.id, 'failed', MESSAGES.gone)
    await deps.notifier.notify({ kind: 'failed', video, detail: MESSAGES.gone })
    return
  }
  if (remote.uploadStatus === 'failed' || remote.uploadStatus === 'rejected') {
    const detail = `YouTube no aceptó el video (${remote.reason ?? remote.uploadStatus}).`
    await deps.videos.setStatus(video.id, 'failed', detail)
    await deps.notifier.notify({ kind: 'failed', video, detail })
    return
  }
  if (remote.privacyStatus === 'public') {
    await deps.videos.setStatus(video.id, 'published')
    return
  }
  const late =
    deps.clock().getTime() > video.publishAt.getTime() + PUBLISH_GRACE_MS
  if (late) {
    await deps.videos.setStatus(video.id, 'failed', MESSAGES.stillPrivate)
    await deps.notifier.notify({
      kind: 'failed',
      video,
      detail: MESSAGES.stillPrivate,
    })
  }
}

/**
 * Asks YouTube how the scheduled videos are doing: published, rejected while
 * processing, deleted in Studio or still private after their time.
 */
export const reviewScheduled = async (deps: VideoDeps): Promise<number> => {
  const videos = await deps.videos.onYouTube(VIDEO_LIST_LIMIT)
  if (videos.length === 0) return 0
  const token = await freshAccessToken(deps)
  if (!token.ok) return 0
  const ids = videos.flatMap((video) =>
    video.youtubeVideoId ? [video.youtubeVideoId] : [],
  )
  const statuses = await deps.api.statuses(token.value, ids)
  if (!statuses.ok) return 0
  const byId = new Map(statuses.value.map((status) => [status.id, status]))
  for (const video of videos) {
    await reviewOne(deps, video, byId.get(video.youtubeVideoId ?? ''))
  }
  return videos.length
}

export const cancelVideo = async (
  deps: Pick<VideoDeps, 'videos' | 'storage'>,
  id: string,
): Promise<Result<void, VideoActionError>> => {
  const video = await deps.videos.find(id)
  if (!video) return err({ code: 'NOT_FOUND' })
  if (!canCancel(video.status)) return err({ code: 'NOT_ALLOWED' })
  await deps.videos.setStatus(id, 'cancelled')
  await deps.storage.remove(video.file.url).catch(() => undefined)
  return ok(undefined)
}

/** Starts a new round of attempts; the caller runs the upload after answering. */
export const retryVideo = async (
  deps: Pick<VideoDeps, 'videos' | 'clock'>,
  id: string,
): Promise<Result<void, VideoActionError>> => {
  const video = await deps.videos.find(id)
  if (!video) return err({ code: 'NOT_FOUND' })
  const now = deps.clock()
  if (!canRetry(video, now)) return err({ code: 'NOT_ALLOWED' })
  await deps.videos.resetForRetry(id, now)
  return ok(undefined)
}
