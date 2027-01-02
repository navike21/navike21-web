import { handleVideoUpload } from '@modules/youtube'

export const POST = (request: Request): Promise<Response> =>
  handleVideoUpload(request)
