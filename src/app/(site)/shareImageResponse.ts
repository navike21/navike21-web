import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { readSiteSettings } from '@modules/settings'
import { connection } from 'next/server'

const DEFAULT_IMAGE = join(
  process.cwd(),
  'src/modules/site/presentation/compartir-navike21.jpg',
)

/** Five minutes: a new image in Ajustes reaches previews soon after saving. */
const CACHE = 'public, max-age=300, s-maxage=300'

/**
 * The image seen when a link is shared: the one chosen in Ajustes → SEO por
 * defecto, or navike21's own while there is none. Pages with their own
 * image (a service, a project) set it in their metadata.
 */
export const shareImageResponse = async (): Promise<Response> => {
  await connection()
  const { shareImage } = await readSiteSettings()
  if (shareImage) {
    const saved = await fetch(shareImage.url).catch(() => null)
    if (saved?.ok && saved.body) {
      return new Response(saved.body, {
        headers: {
          'content-type': saved.headers.get('content-type') ?? 'image/jpeg',
          'cache-control': CACHE,
        },
      })
    }
  }
  return new Response(new Uint8Array(await readFile(DEFAULT_IMAGE)), {
    headers: { 'content-type': 'image/jpeg', 'cache-control': CACHE },
  })
}
