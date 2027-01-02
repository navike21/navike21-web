import { startYouTubeConnection } from '@modules/youtube'

export const GET = (request: Request): Promise<Response> =>
  startYouTubeConnection(request)
