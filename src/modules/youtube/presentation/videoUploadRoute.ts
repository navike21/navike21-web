import 'server-only'
import { getCurrentSession } from '@modules/auth'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'

import { readBlobToken } from '../composition'
import { ACCEPTED_VIDEO_TYPES, VIDEO_LIMITS } from '../domain/scheduledVideo'

const VIDEO_FOLDER = 'youtube/'

const isUploadBody = (value: unknown): value is HandleUploadBody =>
  typeof value === 'object' && value !== null && 'type' in value

/**
 * Hands the browser a short-lived token to send the video straight to Blob,
 * since a server function cannot receive more than 4.5 MB.
 */
export const handleVideoUpload = async (
  request: Request,
): Promise<Response> => {
  const session = await getCurrentSession()
  if (!session) {
    return Response.json({ error: 'Inicia sesión otra vez.' }, { status: 401 })
  }
  try {
    const body: unknown = await request.json()
    if (!isUploadBody(body)) {
      return Response.json({ error: 'Pedido inválido.' }, { status: 400 })
    }
    const result = await handleUpload({
      body,
      request,
      token: readBlobToken(),
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith(VIDEO_FOLDER)) {
          throw new Error('Wrong folder')
        }
        return {
          allowedContentTypes: [...ACCEPTED_VIDEO_TYPES],
          maximumSizeInBytes: VIDEO_LIMITS.maxBytes,
          addRandomSuffix: true,
        }
      },
    })
    return Response.json(result)
  } catch {
    return Response.json(
      { error: 'No pudimos preparar la subida. Intenta de nuevo.' },
      { status: 400 },
    )
  }
}
