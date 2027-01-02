import 'server-only'
import {
  youtubeFailedEmail,
  youtubeReconnectEmail,
  youtubeRetryingEmail,
  type TemplateMailer,
} from '@shared/infrastructure/mail'

import type { VideoNotice, VideoNotifier } from '../domain/youtubePorts'

type NotifierOptions = {
  readonly mailer: TemplateMailer
  /** Who gets the notice when the person who scheduled it has no account any more. */
  readonly teamInbox: () => Promise<string | null>
  readonly screenUrl: URL
}

const templateFor = (notice: VideoNotice, screenUrl: URL) => {
  const links = { screenUrl }
  if (notice.kind === 'retrying') {
    return youtubeRetryingEmail(
      {
        title: notice.video.title,
        publishAt: notice.video.publishAt,
        detail: notice.detail,
        nextAttemptAt: notice.nextAttemptAt,
      },
      links,
    )
  }
  if (notice.kind === 'failed') {
    return youtubeFailedEmail(
      {
        title: notice.video.title,
        publishAt: notice.video.publishAt,
        detail: notice.detail,
      },
      links,
    )
  }
  return youtubeReconnectEmail(notice.video, links)
}

/** Emails the person who scheduled the video through the site's SMTP. */
export const createVideoNotifier = ({
  mailer,
  teamInbox,
  screenUrl,
}: NotifierOptions): VideoNotifier => ({
  async notify(notice) {
    const to = notice.video.ownerEmail ?? (await teamInbox())
    if (!to) return false
    return mailer.send(to, templateFor(notice, screenUrl)).catch(() => false)
  },
})
