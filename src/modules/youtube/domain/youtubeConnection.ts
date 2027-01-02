/** The one YouTube channel the gestor publishes to. */
export type YouTubeConnection = {
  readonly channelId: string
  readonly channelTitle: string
  readonly connectedAt: Date
  readonly connectedById: string | null
  /** Set when Google refused the saved token; uploads wait for a reconnect. */
  readonly revokedAt: Date | null
}

/** What the gestor keeps after Google's sign-in; the token is stored encrypted. */
export type NewYouTubeConnection = {
  readonly channelId: string
  readonly channelTitle: string
  readonly refreshToken: string
  readonly connectedAt: Date
  readonly connectedById: string
}

/** Read-only access to the channel name and video status, plus uploads. */
export const YOUTUBE_SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly',
] as const

/** Where Google sends the browser back; registered in Google Cloud. */
export const OAUTH_CALLBACK_PATH = '/api/youtube/oauth/callback'
