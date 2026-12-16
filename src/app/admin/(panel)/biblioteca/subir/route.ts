import { handleMediaUpload } from '@modules/media'

export const POST = (request: Request): Promise<Response> =>
  handleMediaUpload(request)
