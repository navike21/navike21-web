import { upload } from '@vercel/blob/client'

import { checkImageFile, isSvgType, svgSize } from '../domain/media'

const UPLOAD_ROUTE = '/admin/biblioteca/subir'
const MULTIPART_THRESHOLD_BYTES = 4 * 1024 * 1024

type PreparedUpload = {
  readonly url: string
  readonly filename: string
  readonly width: number
  readonly height: number
}

export type UploadOutcome =
  | { readonly ok: true; readonly file: PreparedUpload }
  | { readonly ok: false; readonly message: string }

const CHECK_MESSAGES = {
  UNSUPPORTED_TYPE: 'no es JPG, PNG, WebP, AVIF ni SVG',
  TOO_LARGE: 'pesa más de 8 MB',
} as const

const readImageSize = async (
  file: File,
): Promise<{ width: number; height: number }> => {
  if (isSvgType(file.type)) {
    const size = svgSize(await file.text())
    if (!size) throw new Error('SVG sin tamaño')
    return size
  }
  const bitmap = await createImageBitmap(file)
  const size = { width: bitmap.width, height: bitmap.height }
  bitmap.close()
  return size
}

/** Checks the file in the browser, sends it to Vercel Blob and returns what the server must register. */
export const uploadImage = async (file: File): Promise<UploadOutcome> => {
  const check = checkImageFile({ contentType: file.type, sizeBytes: file.size })
  if (!check.ok) {
    const reason =
      check.error.code === 'TOO_LARGE'
        ? CHECK_MESSAGES.TOO_LARGE
        : CHECK_MESSAGES.UNSUPPORTED_TYPE
    return { ok: false, message: `${file.name} ${reason}.` }
  }

  try {
    const { width, height } = await readImageSize(file)
    const blob = await upload(`medios/${file.name}`, file, {
      access: 'public',
      handleUploadUrl: UPLOAD_ROUTE,
      contentType: file.type,
      multipart: file.size > MULTIPART_THRESHOLD_BYTES,
    })
    return {
      ok: true,
      file: { url: blob.url, filename: file.name, width, height },
    }
  } catch {
    return { ok: false, message: `No pudimos subir ${file.name}.` }
  }
}
