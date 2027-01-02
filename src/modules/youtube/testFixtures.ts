import type {
  ScheduledVideo,
  VideoDetails,
  VideoFile,
} from './domain/scheduledVideo'
import type { YouTubeConnection } from './domain/youtubeConnection'

export const NOW = new Date('2027-01-02T15:00:00Z')
export const PUBLISH_AT = new Date('2027-01-05T00:00:00Z')

export const VIDEO_FILE: VideoFile = {
  url: 'https://store.public.blob.vercel-storage.com/youtube/short-abc.mp4',
  pathname: 'youtube/short-abc.mp4',
  filename: 'short.mp4',
  contentType: 'video/mp4',
  sizeBytes: 12 * 1024 * 1024,
}

export const VIDEO_DETAILS: VideoDetails = {
  title: '3 señales de que tu negocio necesita un sistema #Shorts',
  description: 'Más en navike21.com/blog',
  tags: ['sistemas', 'pymes'],
  categoryId: '28',
  madeForKids: false,
  containsSyntheticMedia: false,
  publishAt: PUBLISH_AT,
}

export const makeVideo = (
  overrides: Partial<ScheduledVideo> = {},
): ScheduledVideo => ({
  ...VIDEO_DETAILS,
  id: '7c1f2b3c-1111-4c3d-9a0a-0a1b2c3d4e5f',
  file: VIDEO_FILE,
  status: 'pending',
  youtubeVideoId: null,
  attempts: 0,
  lastError: null,
  nextAttemptAt: NOW,
  createdById: 'admin-1',
  ownerEmail: 'ivan@navike21.com',
  createdAt: NOW,
  ...overrides,
})

export const CONNECTION: YouTubeConnection = {
  channelId: 'UC123',
  channelTitle: 'navike21',
  connectedAt: NOW,
  connectedById: 'admin-1',
  revokedAt: null,
}
