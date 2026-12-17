import 'server-only'
import { getCurrentSession } from '@modules/auth'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'

import { readBlobToken } from '../composition'
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES } from '../domain/media'

const isUploadBody = (value: unknown): value is HandleUploadBody =>
  typeof value === 'object' && value !== null && 'type' in value

/**
 * Hands the browser a short-lived token to upload straight to Vercel Blob.
 * The file is registered afterwards by a server action that checks the stored blob.
 */
export const handleMediaUpload = async (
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
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [...ACCEPTED_IMAGE_TYPES],
        maximumSizeInBytes: MAX_IMAGE_BYTES,
        addRandomSuffix: true,
      }),
    })
    return Response.json(result)
  } catch {
    return Response.json(
      { error: 'No pudimos preparar la subida. Intenta de nuevo.' },
      { status: 400 },
    )
  }
}
