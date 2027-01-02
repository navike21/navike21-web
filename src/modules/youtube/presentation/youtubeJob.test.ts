import type * as VideoUseCases from '../application/videoUseCases'
import { runYouTubeJob, youtubeJob } from './youtubeJob'

type UseCases = typeof VideoUseCases

const mocks = vi.hoisted(() => ({
  configured: vi.fn<() => boolean>(() => true),
  due: vi.fn<UseCases['runDueUploads']>(),
  review: vi.fn<UseCases['reviewScheduled']>(async () => 0),
}))

vi.mock('@vercel/schedules', () => ({
  handleSchedule: (handler: () => Promise<void>) => async () => {
    await handler()
    return new Response(null, { status: 200 })
  },
}))
vi.mock('../application/videoUseCases', () => ({
  runDueUploads: mocks.due,
  reviewScheduled: mocks.review,
}))
vi.mock('../composition', () => ({
  isYouTubeConfigured: mocks.configured,
  getVideoDeps: () => ({}),
}))

describe('YouTube schedule', () => {
  it('retries due uploads and then reviews YouTube', async () => {
    // Act
    const response = await youtubeJob(
      new Request('https://navike21.com/api/youtube-subidas', {
        method: 'POST',
      }),
    )

    // Assert
    expect(response.status).toBe(200)
    expect(mocks.due).toHaveBeenCalledTimes(1)
    expect(mocks.review).toHaveBeenCalledTimes(1)
  })

  it('does nothing where YouTube is not configured', async () => {
    // Arrange
    mocks.configured.mockReturnValueOnce(false)
    mocks.due.mockClear()

    // Act
    await runYouTubeJob()

    // Assert
    expect(mocks.due).not.toHaveBeenCalled()
  })
})
