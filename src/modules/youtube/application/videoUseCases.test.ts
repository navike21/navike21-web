import { err, HOUR_MS, MINUTE_MS, ok } from '@shared/domain'

import type { ScheduledVideo } from '../domain/scheduledVideo'
import type {
  ScheduledVideoRepository,
  VideoNotifier,
  VideoStorage,
  YouTubeApi,
  YouTubeConnectionRepository,
} from '../domain/youtubePorts'
import {
  CONNECTION,
  makeVideo,
  NOW,
  PUBLISH_AT,
  VIDEO_DETAILS,
  VIDEO_FILE,
} from '../testFixtures'
import {
  cancelVideo,
  listVideos,
  retryVideo,
  reviewScheduled,
  runDueUploads,
  scheduleVideo,
  uploadVideo,
  type VideoDeps,
} from './videoUseCases'

const ACTOR = { id: 'admin-1', role: 'admin' } as const
const BYTES = new Uint8Array([1, 2, 3])

const makeDeps = (video: ScheduledVideo = makeVideo()) => {
  const videos = {
    add: vi.fn<ScheduledVideoRepository['add']>(async () => video),
    find: vi.fn<ScheduledVideoRepository['find']>(async () => video),
    list: vi.fn<ScheduledVideoRepository['list']>(async () => [video]),
    due: vi.fn<ScheduledVideoRepository['due']>(async () => [video]),
    onYouTube: vi.fn<ScheduledVideoRepository['onYouTube']>(async () => []),
    claim: vi.fn<ScheduledVideoRepository['claim']>(async () => true),
    markScheduled: vi.fn<ScheduledVideoRepository['markScheduled']>(
      async () => undefined,
    ),
    markFailure: vi.fn<ScheduledVideoRepository['markFailure']>(
      async () => undefined,
    ),
    markWaiting: vi.fn<ScheduledVideoRepository['markWaiting']>(
      async () => undefined,
    ),
    setStatus: vi.fn<ScheduledVideoRepository['setStatus']>(
      async () => undefined,
    ),
    resetForRetry: vi.fn<ScheduledVideoRepository['resetForRetry']>(
      async () => undefined,
    ),
  }
  const connections = {
    find: vi.fn<YouTubeConnectionRepository['find']>(async () => CONNECTION),
    refreshToken: vi.fn<YouTubeConnectionRepository['refreshToken']>(
      async () => 'refresh',
    ),
    save: vi.fn<YouTubeConnectionRepository['save']>(),
    markRevoked: vi.fn<YouTubeConnectionRepository['markRevoked']>(
      async () => undefined,
    ),
    remove: vi.fn<YouTubeConnectionRepository['remove']>(),
  }
  const api = {
    authorizationUrl: vi.fn<YouTubeApi['authorizationUrl']>(),
    exchangeCode: vi.fn<YouTubeApi['exchangeCode']>(),
    accessToken: vi.fn<YouTubeApi['accessToken']>(async () => ok('access')),
    channel: vi.fn<YouTubeApi['channel']>(),
    upload: vi.fn<YouTubeApi['upload']>(async () => ok('yt-1')),
    statuses: vi.fn<YouTubeApi['statuses']>(async () => ok([])),
    revoke: vi.fn<YouTubeApi['revoke']>(),
  }
  const storage = {
    read: vi.fn<VideoStorage['read']>(async () => BYTES),
    remove: vi.fn<VideoStorage['remove']>(async () => undefined),
    isOwnFile: vi.fn<VideoStorage['isOwnFile']>(() => true),
  }
  const notifier = { notify: vi.fn<VideoNotifier['notify']>(async () => true) }
  const deps: VideoDeps = {
    videos,
    connections,
    api,
    storage,
    notifier,
    clock: () => NOW,
  }
  return { deps, videos, connections, api, storage, notifier }
}

describe('scheduling a video', () => {
  it('saves a valid video for the connected channel', async () => {
    // Arrange
    const { deps, videos } = makeDeps()

    // Act
    const result = await scheduleVideo(deps, ACTOR, {
      details: VIDEO_DETAILS,
      file: VIDEO_FILE,
    })

    // Assert
    expect(result.ok).toBe(true)
    expect(videos.add).toHaveBeenCalledWith({
      ...VIDEO_DETAILS,
      file: VIDEO_FILE,
      createdById: 'admin-1',
      createdAt: NOW,
    })
  })

  it('refuses invalid details, a missing connection and a foreign file', async () => {
    // Arrange
    const { deps, connections, storage, videos } = makeDeps()
    const input = { details: VIDEO_DETAILS, file: VIDEO_FILE }
    connections.find.mockResolvedValueOnce(null)
    connections.find.mockResolvedValueOnce({ ...CONNECTION, revokedAt: NOW })
    storage.isOwnFile.mockReturnValueOnce(false)

    // Act
    const invalid = await scheduleVideo(deps, ACTOR, {
      ...input,
      details: { ...VIDEO_DETAILS, title: '' },
    })
    const missing = await scheduleVideo(deps, ACTOR, input)
    const revoked = await scheduleVideo(deps, ACTOR, input)
    const foreign = await scheduleVideo(deps, ACTOR, input)

    // Assert
    expect(invalid).toEqual(
      err({ code: 'INVALID', problems: { title: 'REQUIRED' } }),
    )
    expect(missing).toEqual(err({ code: 'NOT_CONNECTED' }))
    expect(revoked).toEqual(err({ code: 'NOT_CONNECTED' }))
    expect(foreign).toEqual(err({ code: 'FILE_NOT_FOUND' }))
    expect(videos.add).not.toHaveBeenCalled()
  })

  it('lists the videos', async () => {
    // Arrange
    const { deps } = makeDeps()

    // Act
    const list = await listVideos(deps)

    // Assert
    expect(list).toHaveLength(1)
  })
})

describe('uploading a video', () => {
  it('sends the file as private with its date and deletes it from Blob', async () => {
    // Arrange
    const { deps, api, videos, storage } = makeDeps()

    // Act
    const outcome = await uploadVideo(deps, 'id')

    // Assert
    expect(outcome).toBe('scheduled')
    expect(videos.claim).toHaveBeenCalledWith(
      'id',
      NOW,
      new Date(NOW.getTime() + 10 * MINUTE_MS),
    )
    expect(api.upload).toHaveBeenCalledWith('access', {
      details: expect.objectContaining({ publishAt: PUBLISH_AT }),
      contentType: 'video/mp4',
      bytes: BYTES,
    })
    expect(videos.markScheduled).toHaveBeenCalledWith(makeVideo().id, 'yt-1')
    expect(storage.remove).toHaveBeenCalledWith(VIDEO_FILE.url)
  })

  it('skips videos that are gone, already on YouTube or claimed by another run', async () => {
    // Arrange
    const { deps, videos, api } = makeDeps()
    videos.find.mockResolvedValueOnce(null)
    videos.find.mockResolvedValueOnce(makeVideo({ status: 'scheduled' }))
    videos.claim.mockResolvedValueOnce(false)

    // Act
    const outcomes = [
      await uploadVideo(deps, 'a'),
      await uploadVideo(deps, 'b'),
      await uploadVideo(deps, 'c'),
    ]

    // Assert
    expect(outcomes).toEqual(['skipped', 'skipped', 'skipped'])
    expect(api.upload).not.toHaveBeenCalled()
  })

  it('retries a temporary failure and tells the owner once', async () => {
    // Arrange
    const { deps, api, videos, notifier } = makeDeps()
    api.upload.mockResolvedValueOnce(
      err({ code: 'QUOTA', detail: 'quotaExceeded' }),
    )

    // Act
    const outcome = await uploadVideo(deps, 'id')

    // Assert
    expect(outcome).toBe('retrying')
    expect(videos.markFailure).toHaveBeenCalledWith(makeVideo().id, {
      attempts: 1,
      lastError: 'quotaExceeded',
      nextAttemptAt: new Date(NOW.getTime() + 15 * MINUTE_MS),
    })
    expect(notifier.notify).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'retrying', detail: 'quotaExceeded' }),
    )
  })

  it('does not email again on later retries', async () => {
    // Arrange
    const { deps, api, notifier } = makeDeps(makeVideo({ attempts: 2 }))
    api.upload.mockResolvedValueOnce(
      err({ code: 'TEMPORARY', detail: 'HTTP 503' }),
    )

    // Act
    const outcome = await uploadVideo(deps, 'id')

    // Assert
    expect(outcome).toBe('retrying')
    expect(notifier.notify).not.toHaveBeenCalled()
  })

  it('treats a thrown error as a temporary failure', async () => {
    // Arrange
    const { deps, storage } = makeDeps(makeVideo({ attempts: 1 }))
    storage.read.mockRejectedValueOnce(new Error('socket hang up'))

    // Act
    const outcome = await uploadVideo(deps, 'id')

    // Assert
    expect(outcome).toBe('retrying')
  })

  it('gives up when YouTube rejects the video or the time runs out', async () => {
    // Arrange
    const { deps, api, videos, storage, notifier } = makeDeps()
    api.upload.mockResolvedValueOnce(
      err({ code: 'REJECTED', detail: 'invalidTitle' }),
    )

    // Act
    const rejected = await uploadVideo(deps, 'id')

    // Assert
    expect(rejected).toBe('failed')
    expect(videos.markFailure).toHaveBeenCalledWith(makeVideo().id, {
      attempts: 1,
      lastError: 'invalidTitle',
      nextAttemptAt: null,
    })
    expect(storage.remove).toHaveBeenCalled()
    expect(notifier.notify).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'failed' }),
    )
  })

  it('gives up on a failure right before the publish time', async () => {
    // Arrange
    const video = makeVideo({
      publishAt: new Date(NOW.getTime() + 4 * MINUTE_MS),
    })
    const { deps, api } = makeDeps(video)
    api.upload.mockResolvedValueOnce(
      err({ code: 'TEMPORARY', detail: 'HTTP 500' }),
    )

    // Act
    const outcome = await uploadVideo(deps, 'id')

    // Assert
    expect(outcome).toBe('failed')
  })

  it('gives up when the file is no longer in Blob', async () => {
    // Arrange
    const { deps, storage, api } = makeDeps()
    storage.read.mockResolvedValueOnce(null)

    // Act
    const outcome = await uploadVideo(deps, 'id')

    // Assert
    expect(outcome).toBe('failed')
    expect(api.upload).not.toHaveBeenCalled()
  })

  it('waits for a reconnect when Google drops the token, without using attempts', async () => {
    // Arrange
    const { deps, api, connections, videos, notifier } = makeDeps()
    api.accessToken.mockResolvedValueOnce(
      err({ code: 'AUTH_REVOKED', detail: 'invalid_grant' }),
    )

    // Act
    const outcome = await uploadVideo(deps, 'id')

    // Assert
    expect(outcome).toBe('waiting')
    expect(connections.markRevoked).toHaveBeenCalledWith(NOW)
    expect(notifier.notify).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'reconnect' }),
    )
    expect(videos.markWaiting).toHaveBeenCalledWith(
      makeVideo().id,
      expect.stringContaining('conectar el canal'),
      new Date(NOW.getTime() + 30 * MINUTE_MS),
    )
    expect(videos.markFailure).not.toHaveBeenCalled()
  })

  it('keeps waiting quietly while the channel is still disconnected', async () => {
    // Arrange
    const { deps, connections, notifier, videos } = makeDeps()
    connections.find.mockResolvedValueOnce({ ...CONNECTION, revokedAt: NOW })

    // Act
    const outcome = await uploadVideo(deps, 'id')

    // Assert
    expect(outcome).toBe('waiting')
    expect(notifier.notify).not.toHaveBeenCalled()
    expect(connections.markRevoked).not.toHaveBeenCalled()
    expect(videos.markWaiting).toHaveBeenCalled()
  })

  it('gives up waiting for a reconnect at the publish time', async () => {
    // Arrange
    const video = makeVideo({ publishAt: new Date(NOW.getTime() + MINUTE_MS) })
    const { deps, connections } = makeDeps(video)
    connections.refreshToken.mockResolvedValueOnce(null)

    // Act
    const outcome = await uploadVideo(deps, 'id')

    // Assert
    expect(outcome).toBe('failed')
  })

  it('handles an upload refused for a revoked token like a reconnect', async () => {
    // Arrange
    const { deps, api } = makeDeps()
    api.upload.mockResolvedValueOnce(
      err({ code: 'AUTH_REVOKED', detail: 'HTTP 401' }),
    )

    // Act
    const outcome = await uploadVideo(deps, 'id')

    // Assert
    expect(outcome).toBe('waiting')
  })
})

describe('scheduled runs', () => {
  it('uploads the due videos and counts the outcomes', async () => {
    // Arrange
    const { deps, videos } = makeDeps()
    videos.due.mockResolvedValueOnce([makeVideo(), makeVideo({ id: 'other' })])
    videos.claim.mockResolvedValueOnce(true).mockResolvedValueOnce(false)

    // Act
    const report = await runDueUploads(deps)

    // Assert
    expect(report).toEqual({
      scheduled: 1,
      retrying: 0,
      waiting: 0,
      failed: 0,
      skipped: 1,
    })
    expect(videos.due).toHaveBeenCalledWith(NOW, 3)
  })

  it('marks published, rejected, deleted and late videos', async () => {
    // Arrange
    const onYouTube = [
      makeVideo({ id: 'public', status: 'scheduled', youtubeVideoId: 'y1' }),
      makeVideo({ id: 'rejected', status: 'scheduled', youtubeVideoId: 'y2' }),
      makeVideo({ id: 'deleted', status: 'scheduled', youtubeVideoId: 'y3' }),
      makeVideo({
        id: 'late',
        status: 'scheduled',
        youtubeVideoId: 'y4',
        publishAt: new Date(NOW.getTime() - 2 * HOUR_MS),
      }),
      makeVideo({ id: 'waiting', status: 'scheduled', youtubeVideoId: 'y5' }),
    ]
    const { deps, videos, api, notifier } = makeDeps()
    videos.onYouTube.mockResolvedValueOnce(onYouTube)
    api.statuses.mockResolvedValueOnce(
      ok([
        {
          id: 'y1',
          uploadStatus: 'processed',
          privacyStatus: 'public',
          reason: null,
        },
        {
          id: 'y2',
          uploadStatus: 'rejected',
          privacyStatus: 'private',
          reason: 'duplicate',
        },
        {
          id: 'y4',
          uploadStatus: 'processed',
          privacyStatus: 'private',
          reason: null,
        },
        {
          id: 'y5',
          uploadStatus: 'processed',
          privacyStatus: 'private',
          reason: null,
        },
      ]),
    )

    // Act
    const reviewed = await reviewScheduled(deps)

    // Assert
    expect(reviewed).toBe(5)
    expect(api.statuses).toHaveBeenCalledWith('access', [
      'y1',
      'y2',
      'y3',
      'y4',
      'y5',
    ])
    expect(videos.setStatus.mock.calls).toEqual([
      ['public', 'published'],
      ['rejected', 'failed', 'YouTube no aceptó el video (duplicate).'],
      ['deleted', 'failed', 'El video ya no está en YouTube.'],
      ['late', 'failed', expect.stringContaining('sigue mostrando')],
    ])
    expect(notifier.notify).toHaveBeenCalledTimes(3)
  })

  it('reviews nothing without videos, a token or an answer', async () => {
    // Arrange
    const { deps, videos, api, connections } = makeDeps()
    const scheduled = [makeVideo({ status: 'scheduled', youtubeVideoId: 'y1' })]
    videos.onYouTube
      .mockResolvedValueOnce(scheduled)
      .mockResolvedValueOnce(scheduled)
    connections.refreshToken.mockResolvedValueOnce(null)
    api.statuses.mockResolvedValueOnce(
      err({ code: 'TEMPORARY', detail: 'HTTP 500' }),
    )

    // Act
    const counts = [
      await reviewScheduled(deps),
      await reviewScheduled(deps),
      await reviewScheduled(deps),
    ]

    // Assert
    expect(counts).toEqual([0, 0, 0])
    expect(videos.setStatus).not.toHaveBeenCalled()
  })
})

describe('cancel and retry', () => {
  it('cancels a waiting video and deletes its file', async () => {
    // Arrange
    const { deps, videos, storage } = makeDeps()

    // Act
    const result = await cancelVideo(deps, 'id')

    // Assert
    expect(result.ok).toBe(true)
    expect(videos.setStatus).toHaveBeenCalledWith('id', 'cancelled')
    expect(storage.remove).toHaveBeenCalledWith(VIDEO_FILE.url)
  })

  it('refuses to cancel a missing or uploaded video', async () => {
    // Arrange
    const { deps, videos } = makeDeps(makeVideo({ status: 'scheduled' }))
    videos.find.mockResolvedValueOnce(null)

    // Act
    const missing = await cancelVideo(deps, 'id')
    const uploaded = await cancelVideo(deps, 'id')

    // Assert
    expect(missing).toEqual(err({ code: 'NOT_FOUND' }))
    expect(uploaded).toEqual(err({ code: 'NOT_ALLOWED' }))
  })

  it('restarts the attempts of a waiting video', async () => {
    // Arrange
    const { deps, videos } = makeDeps(makeVideo({ attempts: 3 }))

    // Act
    const result = await retryVideo(deps, 'id')

    // Assert
    expect(result.ok).toBe(true)
    expect(videos.resetForRetry).toHaveBeenCalledWith('id', NOW)
  })

  it('refuses to retry a missing or failed video', async () => {
    // Arrange
    const { deps, videos } = makeDeps(makeVideo({ status: 'failed' }))
    videos.find.mockResolvedValueOnce(null)

    // Act
    const missing = await retryVideo(deps, 'id')
    const failed = await retryVideo(deps, 'id')

    // Assert
    expect(missing).toEqual(err({ code: 'NOT_FOUND' }))
    expect(failed).toEqual(err({ code: 'NOT_ALLOWED' }))
  })
})
