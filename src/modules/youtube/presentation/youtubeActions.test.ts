import { err, ok } from '@shared/domain'

import type * as ConnectionUseCases from '../application/connectionUseCases'
import type * as VideoUseCases from '../application/videoUseCases'
import { makeVideo } from '../testFixtures'
import {
  cancelVideoAction,
  disconnectAction,
  retryVideoAction,
  scheduleVideoAction,
} from './youtubeActions'

type Videos = typeof VideoUseCases
type Connections = typeof ConnectionUseCases

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn<() => Promise<unknown>>(async () => ({
    id: 'admin-1',
    role: 'admin',
  })),
  revalidatePath: vi.fn<(path: string) => void>(),
  after: vi.fn<(task: () => Promise<void>) => void>(),
  configured: vi.fn<() => boolean>(() => true),
  schedule: vi.fn<Videos['scheduleVideo']>(),
  upload: vi.fn<Videos['uploadVideo']>(async () => 'scheduled'),
  cancel: vi.fn<Videos['cancelVideo']>(),
  retry: vi.fn<Videos['retryVideo']>(),
  disconnect: vi.fn<Connections['disconnect']>(),
}))

vi.mock('@modules/auth', () => ({ requireUser: mocks.requireUser }))
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }))
vi.mock('next/server', () => ({ after: mocks.after }))
vi.mock('../composition', () => ({
  YOUTUBE_ADMIN_PATH: '/admin/youtube',
  isYouTubeConfigured: mocks.configured,
  getVideoDeps: () => ({}),
  getConnectionDeps: () => ({}),
}))
vi.mock('../application/videoUseCases', () => ({
  scheduleVideo: mocks.schedule,
  uploadVideo: mocks.upload,
  cancelVideo: mocks.cancel,
  retryVideo: mocks.retry,
}))
vi.mock('../application/connectionUseCases', () => ({
  disconnect: mocks.disconnect,
}))

const IDLE = { status: 'idle' } as const
const VIDEO_ID = '7c1f2b3c-1111-4c3d-9a0a-0a1b2c3d4e5f'

const formData = (values: Record<string, string>): FormData => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

const VALID_FORM = {
  title: '  Short de enero ',
  description: 'Descripción',
  tags: 'web, Lima',
  categoryId: '28',
  madeForKids: 'on',
  publishAt: '2027-01-09T19:00',
  fileUrl: 'https://s.public.blob.vercel-storage.com/youtube/a.mp4',
  filePathname: 'youtube/a.mp4',
  filename: 'a.mp4',
  contentType: 'video/mp4',
  sizeBytes: '1024',
}

const runAfterTasks = async () => {
  for (const [task] of mocks.after.mock.calls) await task()
}

describe('schedule video action', () => {
  beforeEach(() => {
    mocks.after.mockClear()
    mocks.upload.mockClear()
    mocks.schedule.mockReset()
    mocks.configured.mockReturnValue(true)
  })

  it('schedules the video and uploads it after answering', async () => {
    // Arrange
    mocks.schedule.mockResolvedValueOnce(ok(makeVideo({ id: VIDEO_ID })))

    // Act
    const state = await scheduleVideoAction(IDLE, formData(VALID_FORM))
    await runAfterTasks()

    // Assert
    expect(state.status).toBe('success')
    expect(mocks.schedule).toHaveBeenCalledWith(
      {},
      { id: 'admin-1', role: 'admin' },
      {
        details: {
          title: 'Short de enero',
          description: 'Descripción',
          tags: ['web', 'Lima'],
          categoryId: '28',
          madeForKids: true,
          containsSyntheticMedia: false,
          publishAt: new Date('2027-01-10T00:00:00Z'),
        },
        file: {
          url: VALID_FORM.fileUrl,
          pathname: 'youtube/a.mp4',
          filename: 'a.mp4',
          contentType: 'video/mp4',
          sizeBytes: 1024,
        },
      },
    )
    expect(mocks.upload).toHaveBeenCalledWith({}, VIDEO_ID)
  })

  it('explains what is wrong', async () => {
    // Arrange
    mocks.schedule
      .mockResolvedValueOnce(
        err({ code: 'INVALID', problems: { title: 'REQUIRED' } }),
      )
      .mockResolvedValueOnce(err({ code: 'NOT_CONNECTED' }))

    // Act
    const broken = await scheduleVideoAction(IDLE, formData({ title: 'x' }))
    const invalid = await scheduleVideoAction(IDLE, formData(VALID_FORM))
    const notConnected = await scheduleVideoAction(IDLE, formData(VALID_FORM))
    mocks.configured.mockReturnValueOnce(false)
    const notConfigured = await scheduleVideoAction(IDLE, formData(VALID_FORM))

    // Assert
    expect(broken.message).toContain('falta el video o la fecha')
    expect(invalid).toEqual({
      status: 'error',
      message: 'Revisa los campos marcados.',
      fieldErrors: { title: 'Escribe un título.' },
    })
    expect(notConnected.message).toContain('Conecta el canal')
    expect(notConfigured.message).toContain('no está configurado')
    expect(mocks.after).not.toHaveBeenCalled()
  })
})

describe('video list actions', () => {
  beforeEach(() => {
    mocks.after.mockClear()
    mocks.configured.mockReturnValue(true)
  })

  it('cancels a video', async () => {
    // Arrange
    mocks.cancel.mockResolvedValueOnce(ok(undefined))
    mocks.cancel.mockResolvedValueOnce(err({ code: 'NOT_ALLOWED' }))

    // Act
    const done = await cancelVideoAction(IDLE, formData({ id: VIDEO_ID }))
    const refused = await cancelVideoAction(IDLE, formData({ id: VIDEO_ID }))
    const badId = await cancelVideoAction(IDLE, formData({ id: 'x' }))

    // Assert
    expect(done).toEqual({
      status: 'success',
      message: 'Programación cancelada.',
    })
    expect(refused.message).toContain('ya no se puede cambiar')
    expect(badId.message).toContain('ya no está en la lista')
  })

  it('retries a video right away', async () => {
    // Arrange
    mocks.retry.mockResolvedValueOnce(ok(undefined))
    mocks.retry.mockResolvedValueOnce(err({ code: 'NOT_FOUND' }))

    // Act
    const done = await retryVideoAction(IDLE, formData({ id: VIDEO_ID }))
    const missing = await retryVideoAction(IDLE, formData({ id: VIDEO_ID }))
    const badId = await retryVideoAction(IDLE, formData({}))

    // Assert
    expect(done.status).toBe('success')
    expect(mocks.after).toHaveBeenCalledTimes(1)
    expect(missing.status).toBe('error')
    expect(badId.status).toBe('error')
  })

  it('disconnects the channel for administrators only', async () => {
    // Arrange
    mocks.disconnect.mockResolvedValueOnce(ok(undefined))
    mocks.disconnect.mockResolvedValueOnce(err({ code: 'FORBIDDEN' }))

    // Act
    const done = await disconnectAction(IDLE, formData({}))
    const refused = await disconnectAction(IDLE, formData({}))

    // Assert
    expect(done.status).toBe('success')
    expect(refused.message).toContain('Solo una persona administradora')
  })

  it('stops every action where YouTube is not configured', async () => {
    // Arrange
    mocks.configured.mockReturnValue(false)

    // Act
    const states = [
      await cancelVideoAction(IDLE, formData({ id: VIDEO_ID })),
      await retryVideoAction(IDLE, formData({ id: VIDEO_ID })),
      await disconnectAction(IDLE, formData({})),
    ]

    // Assert
    expect(states.every((state) => state.status === 'error')).toBe(true)
  })
})
