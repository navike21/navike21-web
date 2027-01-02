import { HOUR_MS, MINUTE_MS } from '@shared/domain'

import {
  makeVideo,
  NOW,
  PUBLISH_AT,
  VIDEO_DETAILS,
  VIDEO_FILE,
} from '../testFixtures'
import {
  canCancel,
  canRetry,
  checkVideo,
  fileProblem,
  isVideoContentType,
  nextAttemptAt,
  parseTags,
  shortError,
  tagsLength,
  VIDEO_LIMITS,
} from './scheduledVideo'

const later = (ms: number) => new Date(NOW.getTime() + ms)

describe('video rules', () => {
  it('accepts a complete video', () => {
    // Act
    const problems = checkVideo(VIDEO_DETAILS, VIDEO_FILE, NOW)

    // Assert
    expect(problems).toEqual({})
  })

  it('reports every field YouTube would refuse', () => {
    // Arrange
    const details = {
      ...VIDEO_DETAILS,
      title: 'a'.repeat(101),
      description: 'usa <b>',
      tags: ['x'.repeat(101)],
      publishAt: later(5 * MINUTE_MS),
    }

    // Act
    const problems = checkVideo(
      details,
      { ...VIDEO_FILE, contentType: 'video/mp4', sizeBytes: 0 },
      NOW,
    )

    // Assert
    expect(problems).toEqual({
      title: 'TOO_LONG',
      description: 'ANGLE_BRACKETS',
      tags: 'TOO_LONG',
      publishAt: 'TOO_SOON',
      file: 'REQUIRED',
    })
  })

  it('asks for a title and refuses angle brackets in it and in tags', () => {
    // Act
    const empty = checkVideo({ ...VIDEO_DETAILS, title: '  ' }, VIDEO_FILE, NOW)
    const brackets = checkVideo(
      { ...VIDEO_DETAILS, title: 'a > b', tags: ['<web>'] },
      VIDEO_FILE,
      NOW,
    )

    // Assert
    expect(empty.title).toBe('REQUIRED')
    expect(brackets).toEqual({
      title: 'ANGLE_BRACKETS',
      tags: 'ANGLE_BRACKETS',
    })
  })

  it('counts the description in bytes and the tags as YouTube does', () => {
    // Arrange
    const description = 'ñ'.repeat(2501)
    const tags = Array.from({ length: 50 }, (_, index) => `etiqueta ${index}`)

    // Act
    const problems = checkVideo(
      { ...VIDEO_DETAILS, description, tags },
      VIDEO_FILE,
      NOW,
    )

    // Assert
    expect(problems).toEqual({ description: 'TOO_LONG', tags: 'TOO_LONG' })
    expect(tagsLength(['a b', 'c'])).toBe(7)
  })

  it('refuses dates too far or invalid', () => {
    // Act
    const far = checkVideo(
      { ...VIDEO_DETAILS, publishAt: later(VIDEO_LIMITS.maxLeadMs + HOUR_MS) },
      VIDEO_FILE,
      NOW,
    )
    const invalid = checkVideo(
      { ...VIDEO_DETAILS, publishAt: new Date('nope') },
      VIDEO_FILE,
      NOW,
    )

    // Assert
    expect(far.publishAt).toBe('TOO_FAR')
    expect(invalid.publishAt).toBe('REQUIRED')
  })

  it('checks the file type and size', () => {
    // Act & Assert
    expect(fileProblem({ contentType: 'image/png', sizeBytes: 10 })).toBe(
      'UNSUPPORTED_TYPE',
    )
    expect(
      fileProblem({
        contentType: 'video/webm',
        sizeBytes: VIDEO_LIMITS.maxBytes + 1,
      }),
    ).toBe('TOO_LARGE')
    expect(
      fileProblem({ contentType: 'video/quicktime', sizeBytes: 10 }),
    ).toBeUndefined()
    expect(isVideoContentType('video/mp4')).toBe(true)
    expect(isVideoContentType('video/avi')).toBe(false)
  })

  it('splits tags by comma without blanks or repeats', () => {
    // Act
    const tags = parseTags('web,  Lima , , web , diseño   web')

    // Assert
    expect(tags).toEqual(['web', 'Lima', 'diseño web'])
  })
})

describe('retry policy', () => {
  it('waits longer after each failure', () => {
    // Act
    const delays = [1, 2, 3, 4, 5, 6, 9].map(
      (attempts) =>
        (nextAttemptAt(attempts, NOW, PUBLISH_AT)?.getTime() ?? 0) -
        NOW.getTime(),
    )

    // Assert
    expect(delays).toEqual([
      15 * MINUTE_MS,
      30 * MINUTE_MS,
      HOUR_MS,
      2 * HOUR_MS,
      4 * HOUR_MS,
      8 * HOUR_MS,
      8 * HOUR_MS,
    ])
  })

  it('keeps the last attempt before the publish time and then gives up', () => {
    // Arrange
    const publishAt = later(20 * MINUTE_MS)

    // Act
    const last = nextAttemptAt(1, NOW, publishAt)
    const none = nextAttemptAt(1, later(16 * MINUTE_MS), publishAt)

    // Assert
    expect(last).toEqual(later(15 * MINUTE_MS))
    expect(nextAttemptAt(3, NOW, publishAt)).toEqual(later(15 * MINUTE_MS))
    expect(none).toBeNull()
  })

  it('lets only waiting videos be cancelled or retried', () => {
    // Act & Assert
    expect(canCancel('pending')).toBe(true)
    expect(canCancel('scheduled')).toBe(false)
    expect(canRetry(makeVideo(), NOW)).toBe(true)
    expect(canRetry(makeVideo({ status: 'failed' }), NOW)).toBe(false)
    expect(canRetry(makeVideo({ publishAt: later(MINUTE_MS) }), NOW)).toBe(
      false,
    )
  })

  it('shortens long error messages', () => {
    // Act
    const text = shortError('x'.repeat(600))

    // Assert
    expect(text).toHaveLength(VIDEO_LIMITS.lastError)
    expect(text.endsWith('…')).toBe(true)
    expect(shortError('corto')).toBe('corto')
  })
})
