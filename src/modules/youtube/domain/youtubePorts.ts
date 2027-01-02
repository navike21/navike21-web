import type { Result } from '@shared/domain'

import type {
  NewScheduledVideo,
  ScheduledVideo,
  VideoDetails,
  VideoStatus,
} from './scheduledVideo'
import type {
  NewYouTubeConnection,
  YouTubeConnection,
} from './youtubeConnection'

type VideoFailure = {
  readonly attempts: number
  readonly lastError: string
  /** null when the video is given up. */
  readonly nextAttemptAt: Date | null
}

export interface ScheduledVideoRepository {
  add(video: NewScheduledVideo): Promise<ScheduledVideo>
  find(id: string): Promise<ScheduledVideo | null>
  /** Newest publish date first, at most `limit`. */
  list(limit: number): Promise<readonly ScheduledVideo[]>
  /** Pending videos whose next attempt is due, and uploads whose claim ran out. */
  due(now: Date, limit: number): Promise<readonly ScheduledVideo[]>
  /** Videos YouTube has as scheduled, to check their status there. */
  onYouTube(limit: number): Promise<readonly ScheduledVideo[]>
  /** Takes the video for one upload; false if another run already has it. */
  claim(id: string, now: Date, lockedUntil: Date): Promise<boolean>
  markScheduled(id: string, youtubeVideoId: string): Promise<void>
  markFailure(id: string, failure: VideoFailure): Promise<void>
  /** Waits for the next run without counting an attempt, e.g. for a reconnect. */
  markWaiting(id: string, lastError: string, nextAttemptAt: Date): Promise<void>
  setStatus(id: string, status: VideoStatus, lastError?: string): Promise<void>
  /** Back to pending for a new round of attempts. */
  resetForRetry(id: string, now: Date): Promise<void>
}

export interface YouTubeConnectionRepository {
  find(): Promise<YouTubeConnection | null>
  /** The decrypted refresh token, or null when there is none. */
  refreshToken(): Promise<string | null>
  /** Replaces any earlier connection. */
  save(connection: NewYouTubeConnection): Promise<void>
  markRevoked(at: Date): Promise<void>
  remove(): Promise<void>
}

export type YouTubeErrorCode =
  /** The refresh token no longer works: someone has to connect again. */
  | 'AUTH_REVOKED'
  /** The daily quota of the Google project is used up; it resets at midnight in California. */
  | 'QUOTA'
  /** YouTube refused the video or its details; trying again gives the same. */
  | 'REJECTED'
  /** Network or server trouble; worth trying again. */
  | 'TEMPORARY'

export type YouTubeError = {
  readonly code: YouTubeErrorCode
  readonly detail: string
}

type OAuthTokens = {
  readonly refreshToken: string
  readonly accessToken: string
}

export type ChannelInfo = {
  readonly id: string
  readonly title: string
}

export type RemoteVideoStatus = {
  readonly id: string
  /** uploaded, processed, failed, rejected or deleted. */
  readonly uploadStatus: string
  /** private, unlisted or public. */
  readonly privacyStatus: string
  readonly reason: string | null
}

export type VideoUpload = {
  readonly details: VideoDetails
  readonly contentType: string
  readonly bytes: Uint8Array<ArrayBuffer>
}

type AuthorizationRequest = {
  readonly redirectUri: string
  readonly state: string
  readonly codeChallenge: string
}

export interface YouTubeApi {
  authorizationUrl(request: AuthorizationRequest): URL
  exchangeCode(input: {
    readonly code: string
    readonly redirectUri: string
    readonly codeVerifier: string
  }): Promise<Result<OAuthTokens, YouTubeError>>
  accessToken(refreshToken: string): Promise<Result<string, YouTubeError>>
  channel(accessToken: string): Promise<Result<ChannelInfo, YouTubeError>>
  /** Resumable upload as private with publishAt; returns YouTube's video id. */
  upload(
    accessToken: string,
    video: VideoUpload,
  ): Promise<Result<string, YouTubeError>>
  statuses(
    accessToken: string,
    ids: readonly string[],
  ): Promise<Result<readonly RemoteVideoStatus[], YouTubeError>>
  /** Best effort: tells Google to forget the token. */
  revoke(token: string): Promise<void>
}

export interface VideoStorage {
  /** The file's bytes, or null when it is not in our store any more. */
  read(url: string): Promise<Uint8Array<ArrayBuffer> | null>
  remove(url: string): Promise<void>
  /** True only for files of our own Blob store. */
  isOwnFile(url: string): boolean
}

export type VideoNotice =
  | {
      readonly kind: 'retrying'
      readonly video: ScheduledVideo
      readonly detail: string
      readonly nextAttemptAt: Date
    }
  | {
      readonly kind: 'failed'
      readonly video: ScheduledVideo
      readonly detail: string
    }
  | { readonly kind: 'reconnect'; readonly video: ScheduledVideo }

export interface VideoNotifier {
  /** False when the email could not be sent; the upload goes on either way. */
  notify(notice: VideoNotice): Promise<boolean>
}
