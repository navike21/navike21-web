'use client'

import { trackEvent } from '@shared/infrastructure/analytics'
import { useRef } from 'react'

import { SPOT } from '../../domain/spot'

type SpotVideoProps = {
  readonly className?: string
}

/**
 * The launch video with the browser's own controls. Nothing downloads until the
 * visitor presses play, it never starts on its own, and GA4 gets
 * video_start the first time it plays and video_complete when it ends.
 */
export const SpotVideo = ({ className }: SpotVideoProps) => {
  const started = useRef(false)
  const params = { video_title: SPOT.title, video_provider: 'navike21' }
  return (
    <video
      controls
      playsInline
      preload="none"
      poster={SPOT.posterUrl}
      width={SPOT.width}
      height={SPOT.height}
      aria-label={SPOT.title}
      className={className}
      onPlay={() => {
        if (started.current) return
        started.current = true
        trackEvent('video_start', params)
      }}
      onEnded={() => trackEvent('video_complete', params)}
    >
      <source src={SPOT.videoUrl} type="video/mp4" />
      <track
        kind="captions"
        src={SPOT.captionsUrl}
        srcLang="es"
        label="Español"
      />
    </video>
  )
}
