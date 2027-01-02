import { upload } from '@vercel/blob/client'

import {
  fileProblem,
  isVideoContentType,
  type VideoFile,
} from '../domain/scheduledVideo'

const UPLOAD_ROUTE = '/admin/youtube/subir'
const MULTIPART_THRESHOLD_BYTES = 4 * 1024 * 1024

export type VideoUploadOutcome =
  | { readonly ok: true; readonly file: VideoFile }
  | { readonly ok: false; readonly message: string }

const CHECK_MESSAGES = {
  UNSUPPORTED_TYPE: 'no es MP4, MOV ni WebM',
  TOO_LARGE: 'pesa más de 256 MB',
  REQUIRED: 'está vacío',
} as const

/** Checks the file in the browser and sends it to Vercel Blob. */
export const uploadVideoFile = async (
  file: File,
  onProgress?: (percentage: number) => void,
): Promise<VideoUploadOutcome> => {
  const contentType = file.type
  const problem = isVideoContentType(contentType)
    ? fileProblem({ contentType, sizeBytes: file.size })
    : 'UNSUPPORTED_TYPE'
  if (problem || !isVideoContentType(contentType)) {
    const reason =
      problem === 'TOO_LARGE' || problem === 'REQUIRED'
        ? CHECK_MESSAGES[problem]
        : CHECK_MESSAGES.UNSUPPORTED_TYPE
    return { ok: false, message: `${file.name} ${reason}.` }
  }
  try {
    const blob = await upload(`youtube/${file.name}`, file, {
      access: 'public',
      handleUploadUrl: UPLOAD_ROUTE,
      contentType,
      multipart: file.size > MULTIPART_THRESHOLD_BYTES,
      ...(onProgress
        ? {
            onUploadProgress: ({ percentage }: { percentage: number }) =>
              onProgress(percentage),
          }
        : {}),
    })
    return {
      ok: true,
      file: {
        url: blob.url,
        pathname: blob.pathname,
        filename: file.name,
        contentType,
        sizeBytes: file.size,
      },
    }
  } catch {
    return { ok: false, message: `No pudimos subir ${file.name}.` }
  }
}
