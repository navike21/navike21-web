import { finishYouTubeConnection } from '@modules/youtube'

export const GET = (request: Request): Promise<Response> =>
  finishYouTubeConnection(request)
